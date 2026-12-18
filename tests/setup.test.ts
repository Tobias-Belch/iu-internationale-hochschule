import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { checkVersions } from '../scripts/setup.mjs';
import manifest from '../package.json';
import lock from '../package-lock.json';

test('runtime pins agree with the supported setup command', () => {
  const node = readFileSync(new URL('../.nvmrc', import.meta.url), 'utf8').trim();
  expect(node).toBe('26.13.1');
  expect(manifest.packageManager).toBe('npm@12.2.3');
  expect(() => checkVersions(node, '12.2.3')).not.toThrow();
});

test('setup identifies each incorrect prerequisite before installation', () => {
  expect(() => checkVersions('24.0.0', '12.2.3')).toThrow('Node.js 26.13.1 required, found 24.0.0');
  expect(() => checkVersions('26.13.1', '11.0.0')).toThrow('npm 12.2.3 required, found 11.0.0');
});

test('direct dependencies use exact versions matching the lockfile', () => {
  expect(manifest.devDependencies.astro).toBe('7.5.2');
  for (const [name, version] of Object.entries(manifest.devDependencies)) {
    expect(version, name).toMatch(/^\d+\.\d+\.\d+$/);
    expect(lock.packages).toHaveProperty([`node_modules/${name}`, 'version'], version);
  }
});
