import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const slugs = ['bwl', 'psychologie', 'soziale-arbeit', 'gesundheitsmanagement', 'wirtschaftspsychologie'];
const stages = ['fixtures', 'images', 'pilot', 'submission'];
const stageFile = 'scripts/coverage-stage.json';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const read = file => readFileSync(file, 'utf8');

export function stageNumber(source) {
  const data = JSON.parse(source);
  if (Object.keys(data).length !== 1 || !stages.includes(data.stage)) throw Error('Invalid coverage stage');
  return stages.indexOf(data.stage);
}

function inspect(args) {
  const errors = [];
  const paths = new Set();
  let stage = 0;
  let minimum = 0;
  const collect = list => list.split('\0').filter(Boolean).forEach(path => paths.add(path));
  try {
    stage = stageNumber(read(stageFile));
  } catch { errors.push('Restore a valid ' + stageFile); }
  try {
    collect(git('ls-files', '-z', '--cached', '--others', '--exclude-standard'));
  } catch { errors.push('Cannot read Git index'); }
  const base = process.env.CHECK_BASE;
  if (!base && process.env.GITHUB_ACTIONS) errors.push('Missing comparison revision');
  for (const rev of ['HEAD', ...(base ? [base] : [])]) {
    try {
      if (rev !== 'HEAD' && !/^[a-f0-9]{40}$/.test(rev)) throw Error();
      const files = git('ls-tree', '-rz', '--name-only', rev);
      collect(files);
      const old = files.split('\0').includes(stageFile) ? stageNumber(git('show', rev + ':' + stageFile)) : 0;
      minimum = Math.max(old, minimum);
      if (stage > old + 1) errors.push('Skipped coverage stage');
    } catch { errors.push('Cannot verify comparison revision or stage in ' + (rev === 'HEAD' ? rev : 'CHECK_BASE')); }
  }
  if (paths.has('src/generation/images.ts') || [...paths].some(p => p.startsWith('pages/assets/images/'))) minimum = Math.max(minimum, 1);
  if (paths.has('src/pages/[programme].astro') || paths.has('tests/integration/pilot.test.ts')) minimum = Math.max(minimum, 2);
  slugs.forEach((slug, index) => {
    if (paths.has('pages/' + slug + '/index.html')) minimum = Math.max(minimum, index < 2 ? 2 : 3);
  });
  if (stage < minimum) errors.push('Coverage stage regression');
  if (args.length && args.join(' ') !== '--submission') errors.push('Unknown arguments');
  if (args.includes('--submission') && stage !== 3) errors.push('Submission requires five programmes');
  return { paths, stage: Math.max(stage, minimum, args.includes('--submission') ? 3 : 0), errors };
}

// Exclusive paths from #36. A trailing slash denotes the entire directory.
// Each owner's required suites also activate that owner.
const owners = [
  [38, 'setup', 'scripts/setup.mjs'],
  [41, 'check', 'scripts/check.mjs'],
  [42, 'data/schema', 'data/schemas/ scripts/types.ts src/data/schema.ts'],
  [43, 'diagnostics/report', 'src/diagnostics/ tests/diagnostics/'],
  [44, 'data/fixtures', 'tests/fixtures/'],
  [45, 'layout/layout', 'src/styles/ src/layouts/Programme.astro tests/layout/'],
  [46, 'refresh/snapshots', 'data/sources/catalogue.json src/refresh/snapshots.ts src/refresh/extract.ts src/refresh/sanitise.ts'],
  [47, 'refresh/destinations', 'src/refresh/destinations.ts src/refresh/browser.ts docs/agents/destinations.md'],
  [48, 'review/report', 'src/review/ tests/review/ docs/agents/collection-prompt.md'],
  [49, 'refresh/workflow', 'scripts/refresh.ts docs/agents/refresh.md'],
  [50, 'validation/content', 'src/validation/content.ts src/validation/evidence.ts src/validation/assets.ts scripts/proposals.ts'],
  [51, 'validation/links', 'src/validation/links.ts src/data/destinations.ts'],
  [52, 'personalisation/resolver', 'src/personalisation/context.ts src/personalisation/presentation.ts src/personalisation/hierarchies.ts'],
  [53, 'components/choices', 'src/components/Hero.astro src/components/StudyFormats.astro src/components/Action.astro src/components/Warning.astro'],
  [54, 'components/sections', 'src/components/Overview.astro src/components/Curriculum.astro src/components/Careers.astro src/components/Admission.astro src/components/Related.astro src/components/FAQ.astro src/components/Contact.astro'],
  [55, 'components/navigation', 'src/components/SectionNavigation.astro src/components/Claim.astro src/components/Sources.astro src/client/navigation.ts'],
  [56, 'components/brochure browser/brochure', 'src/components/Brochure.astro src/client/brochure.ts'],
  [57, 'personalisation/apply browser/initialisation', 'src/client/initialise.ts src/client/apply.ts src/components/EntryScripts.astro'],
  [58, 'components/composition', 'src/components/ProgrammePage.astro src/data/page-props.ts scripts/preview-proposal.ts'],
  [59, 'generation/generate', 'scripts/generate.ts src/middleware.ts src/generation/ tests/generation/'],
  [60, 'validation/static', 'src/validation/matrix.ts src/validation/html.ts src/validation/coverage.ts .htmlvalidate.json'],
  [61, 'browser/variants browser/accessibility browser/journey', 'tests/browser/helpers.ts tests/browser/fixtures.ts src/validation/browser.ts'],
  [62, 'browser/first-render', 'tests/browser/frames.ts tests/browser/render-faults.ts tests/browser/first-render-fixtures.ts'],
  [63, 'integration/acceptance', 'scripts/failures.ts src/validation/run.ts docs/agents/validation.md'],
  [64, 'data/images', 'data/assets/catalogue.json data/assets/images/'],
  [66, 'generation/images', 'pages/assets/images/ src/generation/images.ts'],
  [67, 'data/bwl', 'data/programmes/bwl/ data/sources/snapshots/bwl/'],
  [68, 'data/psychologie', 'data/programmes/psychologie/ data/sources/snapshots/psychologie/'],
  [69, 'data/soziale-arbeit', 'data/programmes/soziale-arbeit/ data/sources/snapshots/soziale-arbeit/'],
  [70, 'data/gesundheitsmanagement', 'data/programmes/gesundheitsmanagement/ data/sources/snapshots/gesundheitsmanagement/'],
  [71, 'data/wirtschaftspsychologie', 'data/programmes/wirtschaftspsychologie/ data/sources/snapshots/wirtschaftspsychologie/'],
  [72, 'integration/pilot', 'src/pages/[programme].astro pages/bwl/index.html pages/psychologie/index.html'],
];

export function registration(paths, stage) {
  const active = new Set([38, 41]);
  const suites = new Map();
  for (const [owner, names, triggers] of owners) {
    for (const name of names.split(' ')) {
      const file = 'tests/' + name + (name.startsWith('browser/') ? '.spec.ts' : '.test.ts');
      if (suites.has(file)) throw Error('Duplicate suite');
      suites.set(file, owner);
      if (paths.has(file)) active.add(owner);
    }
    for (const file of paths) {
      if (owner === 59 && ['src/generation/images.ts', 'tests/generation/images.test.ts'].includes(file)) continue;
      if (triggers.split(' ').some(p => p.endsWith('/') ? file.startsWith(p) : p === file)) active.add(owner);
    }
  }
  if (stage || active.has(63)) {
    for (const [owner] of owners) {
      if (owner <= 63 || (stage >= 1 && owner <= 66) || (stage >= 2 && [67, 68, 72].includes(owner)) || stage === 3) active.add(owner);
    }
  }
  return { active, suites };
}

function command(program, ...args) {
  return () => new Promise(resolveStatus => {
    console.log('Running', program, ...args);
    const child = spawn(program, args, { stdio: 'inherit' });
    child.on('error', () => resolveStatus(1));
    child.on('close', code => resolveStatus(code ?? 1));
  });
}

// Read fresh reports only. A successful process alone cannot establish coverage.
export function observedFiles(report, browser) {
  const files = new Map();
  function record(file, passed) {
    files.set(file, passed && files.get(file) !== false);
  }
  if (!browser) {
    for (const result of report.testResults) {
      record(relative('.', result.name), result.status === 'passed' && result.assertionResults.length > 0 &&
        result.assertionResults.every(a => a.status === 'passed'));
    }
  } else {
    function visit(suite) {
      for (const spec of suite.specs) {
        record(relative('.', resolve(report.config.rootDir, spec.file)), spec.tests.length > 0 &&
          spec.tests.every(test => test.status === 'expected' && test.results.length > 0 &&
            test.results.every(result => result.status === 'passed')));
      }
      suite.suites?.forEach(visit);
    }
    report.suites.forEach(visit);
  }
  if (!files.size) throw Error('Empty test run');
  return files;
}

export function registry({ paths, stage, errors }) {
  const { active, suites } = registration(paths, stage);
  const checks = [];
  function add(id, owner, inputs, run, requires = []) {
    checks.push({ id, owner, inputs, run, requires });
  }
  add('validation command', 41, ['scripts/validate.mjs'], async () => 0);
  add('coverage', 41, [stageFile], async () => {
    if (errors.length) throw Error(errors.join(', '));
    return 0;
  });
  const types = active.has(42) ? ['declarations'] : [];
  if (types.length) add('declarations', 42, ['scripts/types.ts'], command('node', 'scripts/types.ts'));
  add('lint', 41, ['eslint.config.mjs'], command('node_modules/.bin/eslint', '.'));
  add('astro', 41, ['astro.config.mjs'], command('node_modules/.bin/astro', 'check'), types);
  add('typescript', 41, ['tsconfig.json'], command('node_modules/.bin/tsc', '--noEmit', '--strict'), types);

  for (const [owner, names] of owners) {
    if (!active.has(owner)) add('#' + owner + ' ' + names, owner, [], null);
  }
  for (const browser of [false, true]) {
    const id = browser ? 'chromium' : 'vitest';
    const expected = [...suites].filter(([file, owner]) => active.has(owner) && file.startsWith('tests/browser/') === browser);
    const extra = [...paths].some(file => file.startsWith('tests/browser/') && /\.(test|spec)\.[jt]s$/.test(file));
    if (browser && !expected.length && !extra) continue;
    const reports = new Map();
    const required = new Map(expected);
    add(id, 41, browser ? ['playwright.config.ts'] : [], async () => {
      const output = resolve(mkdtempSync('test-results/run-'), 'results.json');
      if (browser) process.env.PLAYWRIGHT_JSON_OUTPUT_FILE = output;
      const run = browser
        ? command('node_modules/.bin/playwright', 'test', '--reporter=list,json')
        : command('node_modules/.bin/vitest', 'run', '--exclude', 'tests/browser/**', '--allowOnly=false', '--reporter=default', '--reporter=json', '--outputFile.json=' + output);
      const status = await run();
      if (!existsSync(output)) throw Error('Missing report for ' + id);
      for (const [file, passed] of observedFiles(JSON.parse(read(output)), browser)) reports.set(file, passed);
      return status || Number([...reports.values()].includes(false));
    });
    // Reconcile after the process, including when a sibling suite failed.
    checks.at(-1).suiteResults = () => suiteResults(required, reports);
  }

  // Until #63 the generator and validators are exercised by disposable suites.
  // Never run an integrated build against the fixtures stage.
  if (active.has(59)) add('generator module', 59, ['scripts/generate.ts', 'src/generation/index.ts'], async () => 0);
  if (active.has(63)) add('validation module', 63, ['src/validation/run.ts', 'scripts/failures.ts'], async () => 0);
  if (stage) {
    add('generate', 59, ['scripts/generate.ts'], command('node', 'scripts/generate.ts'), ['coverage', 'generator module', ...types]);
    add('validate', 63, ['src/validation/run.ts'], async () => {
      const { validate } = await import('../src/validation/run.ts');
      const result = await validate({ inputRoot: resolve('.'), outputRoot: resolve('pages'), stage: stages[stage],
        slugs: slugs.slice(0, [0, 0, 2, 5][stage]) });
      return Number(result.diagnostics.some(d => d.severity === 'error'));
    }, ['generate', 'validation module']);
  }
  add('output', 41, [], async () => {
    if (git('status', '--porcelain', '--untracked-files=all', '--ignored', '--', 'pages')) throw Error('Modified, missing or unexpected output');
    if (!stage && git('ls-files', 'pages')) throw Error('Fixtures must not commit output');
    for (const slug of slugs.slice(0, [0, 0, 2, 5][stage])) {
      if (!existsSync('pages/' + slug + '/index.html')) throw Error('Missing page for ' + slug);
    }
    return 0;
  });
  return checks;
}

export function suiteResults(required, reports) {
  const files = new Set([...required.keys(), ...reports.keys()]);
  return [...files].map(file => {
    const observed = reports.has(file);
    const status = reports.get(file) ? 'passed' : 'failed';
    const reason = observed ? 'Empty, skipped or failed suite' : 'Missing suite result. Restore or run ' + file;
    return result(file, status, status === 'failed' ? reason : undefined, 1, Number(observed));
  });
}

function result(id, status, reason, expected, observed) {
  const diagnostics = reason ? [{
    severity: 'error', stage: id, rule: 'check.' + status, reason,
    programme: null, offering: null, hierarchy: null, viewport: null,
    entry: null, state: null, field: null, element: null,
  }] : [];
  return { id, status, diagnostics, expected, observed };
}

export async function execute(checks, exists = existsSync) {
  const results = new Map();
  const waiting = new Map(checks.map(c => [c.id, c]));
  if (waiting.size !== checks.length) throw Error('Duplicate check ID');
  while (waiting.size) {
    const ready = [...waiting.values()].filter(c => c.requires.every(id => results.has(id)));
    if (!ready.length) throw Error('Cycle or unknown dependency');
    for (const { id, requires, inputs, run } of ready) {
      waiting.delete(id);
      let status = run ? 'passed' : 'pending';
      let reason;
      const blocked = requires.filter(key => results.get(key).status !== 'passed');
      const missing = inputs.filter(file => !exists(file));
      if (missing.length) {
        status = 'failed';
        reason = 'Restore ' + missing.join(', ');
      } else if (blocked.length) {
        status = 'blocked';
        reason = 'Requires ' + blocked.join(', ');
      } else if (run) {
        try {
          if (await run() !== 0) throw Error('Check exit status and results for ' + id);
        } catch (error) {
          status = 'failed';
          reason = error.message;
        }
      }
      results.set(id, result(id, status, reason, Number(Boolean(run)), Number(Boolean(run) && !missing.length && !blocked.length)));
    }
  }
  if (!results.size || results.size !== checks.length) throw Error('Incomplete check registry');
  for (const check of checks) {
    for (const suite of check.suiteResults?.() ?? []) {
      if (results.has(suite.id)) throw Error('Duplicate suite ID');
      results.set(suite.id, suite);
    }
  }
  return [...results.values()].sort((a, b) => a.id.localeCompare(b.id));
}

export async function check(args) {
  mkdirSync('test-results', { recursive: true });
  const selection = inspect(args);
  const results = await execute(registry(selection));
  const failures = results.flatMap(r => r.diagnostics);
  const exitCode = Number(failures.length > 0);
  const outstanding = slugs.slice([0, 0, 2, 5][selection.stage]);
  const summary = [
    '## Automated checks (' + stages[selection.stage] + ')',
    outstanding.length ? 'Incomplete submission. Outstanding programmes – ' + outstanding.join(', ') : 'Manual acceptance required.',
    ...results.map(r => '- ' + r.status + ' — ' + r.id + (r.diagnostics.length ? ' — ' + r.diagnostics[0].reason : '')),
    '', 'Errors ' + failures.length + ' · Exit ' + exitCode, '',
  ].join('\n');
  writeFileSync('test-results/report.json', JSON.stringify({ results, exitCode, outstanding }, null, 2));
  writeFileSync('test-results/report.md', summary);
  console.log(summary);
  return exitCode;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  process.exitCode = await check(process.argv.slice(2));
}
