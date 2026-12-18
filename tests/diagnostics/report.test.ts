import { mkdtemp, readFile, rm, symlink, mkdir, readdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { report, type Diagnostic, type CheckResult } from '../../src/diagnostics/index.ts'

const finding: Diagnostic = {
  severity: 'warning', stage: 'links', rule: 'link.unsupported-format',
  programme: 'bwl', offering: 'bwl-dual', hierarchy: 'conversion',
  viewport: 390, state: 'initial', field: null, element: '[data-slot=related-links] a',
  entry: { intent: 'apply', format: 'dual', section: 'curriculum' },
  reason: 'Unsupported format for Psychologie.',
}
const ok: CheckResult = { id: 'links', status: 'passed', expected: 1, observed: 1, diagnostics: [] }
let root: string
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'diagnostics-'))
  vi.spyOn(console, 'log').mockImplementation(() => {})
})
afterEach(async () => {
  vi.restoreAllMocks()
  await rm(root, { recursive: true })
})
async function outputs() {
  return Promise.all(['report.json', 'report.md'].map(file => readFile(join(root, file), 'utf8')))
}

it('keeps unaffected programmes and stable details across permutations', async () => {
  const checks: CheckResult[] = [
    { ...ok, id: 'static.psychologie', programme: 'psychologie', variants: 6 },
    { ...ok, id: 'static.bwl', programme: 'bwl', variants: 9 },
    { ...ok, id: 'generation', status: 'blocked', observed: 0 },
    { ...ok, id: 'future', status: 'pending', observed: 0 },
    { ...ok, diagnostics: [
      { ...finding, viewport: 1280 }, finding, { ...finding, reason: 'Alternative' },
      { ...finding, viewport: 320, severity: 'error' },
    ] },
  ]
  const first = await report(checks, root)
  expect(first.exitCode).toBe(1)
  expect(console.log).toHaveBeenCalledWith(first.summary)
  const files = await outputs()
  const json = JSON.parse(files[0])
  expect(json.totals).toEqual({ error: 1, warning: 3, 'review-required': 0 })
  expect(json.checks[2].diagnostics[2]).toEqual(finding)
  for (const text of [first.summary, files[1]]) {
    expect(text).toContain('bwl / 9 variants — passed')
    expect(text).toContain('psychologie / 6 variants — passed')
    expect(text).toContain('generation — blocked')
    expect(text).toContain('future — pending')
    expect(text).toContain('section=curriculum')
    expect(text.indexOf('viewport=320')).toBeLessThan(text.indexOf('viewport=1280'))
  }
  expect(await report(checks.reverse().map(c => ({ ...c, diagnostics: c.diagnostics.toReversed() })), root))
    .toEqual(first)
  expect(await outputs()).toEqual(files)
})

it.each(['warning', 'review-required', 'error'] as const)('handles %s independently', async severity => {
  const result = await report([{ ...ok, diagnostics: [{ ...finding, severity }] }], root)
  expect(result.exitCode).toBe(severity === 'error' ? 1 : 0)
  expect(result.reviewRequired).toBe(severity === 'review-required')
  expect(result.summary).toContain(severity + ' links')
})

it.each([
  { failed: 1 }, { observed: 59, blocked: 1 }, { observed: 59 }, { observed: 61 },
  { status: 'failed' }, { status: 'blocked' }, { missing: 1 },
] as const)('fails incomplete or unsuccessful coverage %j', async change => {
  const result = await report([{ ...ok, expected: 60, observed: 60, ...change }], root)
  expect(result.exitCode).toBe(1)
  if ('observed' in change && change.observed === 59) {
    expect(result.summary).toContain('blocked' in change ? 'blocked 1, missing 0' : 'blocked 0, missing 1')
  }
})

it('projects only public fields and keeps Markdown literal and terminal output on one line per record', async () => {
  const unsafe = {
    ...finding, entry: { ...finding.entry!, name: 'private' }, raw: 'private',
    field: 'private@example.invalid', state: 'phone=0123456789',
    reason: '\x1b[31m\n# forged <script> ``` [x](url)',
  }
  const { summary } = await report([{ ...ok, diagnostics: [unsafe] }], root)
  const [json, md] = await outputs()
  for (const text of [summary, json, md]) {
    expect(text).not.toContain(String.fromCharCode(27))
    expect(text).not.toMatch(/private|0123456789|\n# forged/)
  }
  expect(md.split('\n').filter(Boolean).slice(1).every(line => line.startsWith('    '))).toBe(true)
  expect(summary.split('\n')).toHaveLength(3)
})

it('rejects deployable paths and aliases before writing', async () => {
  const pages = join(root, 'pages')
  await mkdir(pages)
  const alias = join(root, 'alias')
  await symlink(pages, alias)
  for (const target of [pages, alias]) {
    await expect(report([ok], join(target, 'nested'))).rejects.toThrow()
  }
  expect(await readdir(pages)).toEqual([])
})

it('retains reviewed entry links and selectors without revealing submitted values', async () => {
  const reason = 'Target ../psychologie/?intent=explore&format=dual does not support dual.'
  const selectors = ['a[href*="?intent=explore"]', 'input[name="email"]']
  const diagnostics = [
    ...selectors.map(element => ({ ...finding, reason, element })),
    { ...finding, reason: '?intent=explore&format=private', element: 'input[name="email"][value="private"]' },
    { ...finding, reason: '?intent=apply&other=private', element: 'input[name=private]' },
  ]
  const { summary } = await report([{ ...ok, diagnostics }], root)
  const [json, md] = await outputs()
  for (const text of [summary, md, json.replaceAll('\\"', '"')]) {
    expect(text).toContain(reason)
    for (const selector of selectors) expect(text).toContain(selector)
    expect(text).not.toContain('private')
  }
})
