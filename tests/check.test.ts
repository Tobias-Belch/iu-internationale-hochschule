import { expect, test } from 'vitest';
import { execute, observedFiles, registration, stageNumber } from '../scripts/check.mjs';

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
  expect(() => observedFiles({ testResults: [{ assertionResults: [{ status: 'pending' }] }] }, false)).toThrow();
  expect(() => observedFiles({ suites: [{ specs: [{ tests: [{ status: 'skipped' }] }] }] }, true)).toThrow();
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
