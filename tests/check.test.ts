import { expect, test } from 'vitest';
import { execute, observedFiles, registration, registry, stageNumber, suiteResults } from '../scripts/check.mjs';

test('registration uses exclusive files and keeps every suite for that owner', () => {
  const { active, suites } = registration(new Set(['src/generation/images.ts', 'tests/generation/images.test.ts', 'src/client/apply.ts']), 0);
  expect(active).toEqual(new Set([38, 41, 57, 66]));
  expect(suites.get('tests/browser/initialisation.spec.ts')).toBe(57);
  expect(suites.get('tests/personalisation/apply.test.ts')).toBe(57);
  expect(registration(new Set(['src/validation/run.ts']), 0).active.has(42)).toBe(true);
});

test('coverage minima are independent of discovery', () => {
  for (const bad of ['{}', 'null', '[]', '{"stage":"unknown"}', '{"stage":"pilot","other":1}']) {
    expect(() => stageNumber(bad)).toThrow();
  }
  expect(registration(new Set(), 1).active.has(64)).toBe(true);
  expect(registration(new Set(), 2).active.has(68)).toBe(true);
  expect(registration(new Set(), 2).active.has(69)).toBe(false);
  expect(registration(new Set(), 3).active.has(71)).toBe(true);
});

test('empty or skipped reports cannot establish coverage', () => {
  expect(() => observedFiles({ testResults: [] }, false)).toThrow();
  const skipped = { name: 'tests/a.test.ts', assertionResults: [{ status: 'pending' }] };
  expect(observedFiles({ testResults: [skipped] }, false).get(skipped.name)).toBe(false);
  const browser = { config: { rootDir: '.' }, suites: [{ specs: [{ file: 'a.spec.ts', tests: [{ status: 'skipped' }] }] }] };
  expect(observedFiles(browser, true).get('a.spec.ts')).toBe(false);
});

test('a failed command blocks only dependants', async () => {
  const failed = { id: 'a', owner: 41, inputs: [], requires: [], run: async () => 1 };
  const dependent = { ...failed, id: 'b', requires: ['a'] };
  const independent = { ...failed, id: 'c', run: async () => 0 };
  const results = await execute([dependent, failed, independent]);
  expect(results.map(({ status }) => status)).toEqual(['failed', 'blocked', 'passed']);
  await expect(execute([])).rejects.toThrow();
  await expect(execute([failed, failed])).rejects.toThrow();
  await expect(execute([dependent])).rejects.toThrow();
  await expect(execute([dependent, { ...failed, requires: ['b'] }])).rejects.toThrow();
});

test('mixed reports retain passing, failing and absent suites on process failure', async () => {
  const reports = observedFiles({ testResults: ['passed', 'failed'].map(status => ({
    name: status, status, assertionResults: [{ status }],
  })) }, false);
  const required = new Map([['passed', 38], ['missing', 41]]);
  const results = await execute([{
    id: 'vitest', owner: 41, inputs: [], requires: [], run: async () => 1,
    suiteResults: () => suiteResults(required, reports),
  }]);
  expect(results.map(r => [r.id, r.status, r.observed])).toEqual([
    ['failed', 'failed', 1], ['missing', 'failed', 0], ['passed', 'passed', 1], ['vitest', 'failed', 1],
  ]);
});

test('fixture checks require the validation command', async () => {
  const checks = registry({ paths: new Set(), stage: 0, errors: [] });
  const commands = checks.filter(check => check.inputs.includes('scripts/validate.mjs'));
  const [result] = await execute(commands, file => file !== 'scripts/validate.mjs');
  expect(result.status).toBe('failed');
  expect(result.diagnostics[0].reason).toContain('scripts/validate.mjs');
});
