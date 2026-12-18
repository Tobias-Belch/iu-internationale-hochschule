import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const { engines } = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));

export function checkVersions(node, npm) {
  const mismatches = [];
  if (node !== engines.node) mismatches.push(`Node.js ${engines.node} required, found ${node}`);
  if (npm !== engines.npm) mismatches.push(`npm ${engines.npm} required, found ${npm}`);
  if (mismatches.length) {
    throw new Error(`${mismatches.join('\n')}\nSelect the pinned versions and rerun npm run setup.`);
  }
}

function run(...args) {
  execFileSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
}

async function setup() {
  const npm = process.env.npm_execpath;
  if (!npm) throw new Error('Run setup with npm run setup.');
  const version = execFileSync(process.execPath, [npm, '--version'], { cwd: root, encoding: 'utf8' });
  checkVersions(process.versions.node, version.trim());

  run(npm, 'ci', '--include=dev', '--strict-allow-scripts');
  const cli = 'node_modules/playwright/cli.js';
  run(cli, 'install', 'chromium');

  // Avoid requesting elevated privileges on hosts that already have the libraries.
  const { chromium } = await import('playwright');
  try {
    await (await chromium.launch()).close();
  } catch (error) {
    if (process.platform !== 'linux' || !/missing dependencies|shared libraries/i.test(error.message)) {
      throw error;
    }
    run(cli, 'install-deps', 'chromium');
    await (await chromium.launch()).close();
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  setup().catch(error => {
    console.error(`Setup failed: ${error.message}`);
    process.exitCode = 1;
  });
}
