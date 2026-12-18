import { expect, test } from 'vitest'
import { expectedEntries, makeBundle } from '../fixtures/index.ts'
import { renderReview } from '../../src/review/index.ts'
import type { Diagnostic } from '../../src/diagnostics/index.ts'

const conflict: Diagnostic = {
  severity: 'review-required', stage: 'collection', rule: 'campus.conflict',
  programme: 'bwl', offering: 'bwl-dual', field: 'campus',
  reason: 'Card lists 20+ locations, FAQ virtual only. Omit physical campus.',
  hierarchy: null, entry: null, viewport: null, state: null, element: null,
}

test('reassesses lost facts and exposes qualifiers, conflicting evidence and missing rights', () => {
  const base = [makeBundle('bwl'), makeBundle('psychologie')]
  const proposal = structuredClone(base)
  const [business, psychology] = proposal
  delete psychology.programme.warning
  const duration = business.programme.claims.find(item => item.id === 'bwl-claim-dual-duration')!
  duration.fact = { shape: 'single', value: 7, unit: 'semesters', qualifier: 'approximate' }
  business.assets[0].rights = ''
  for (const [id, excerpt] of [['card', '20+ locations'], ['faq', 'Virtual only']])
    business.evidence.push({ ...business.evidence[0], id: 'bwl-evidence-campus-' + id, excerpt, location: id })
  const report = renderReview(base, proposal, [conflict], 'abc')
  expect(report.split('\n').filter(line => /^- (Added|Changed|Removed)/.test(line))).toEqual([
    '- Changed `"assets/bwl-asset-example"`',
    '- Changed `"bwl-dual/duration/bwl-claim-dual-duration"`',
    '- Added `"evidence/bwl-evidence-campus-card"`',
    '- Added `"evidence/bwl-evidence-campus-faq"`',
    '- Removed (reassess) `"warning"`',
  ])
  for (const expected of [conflict.reason, 'Exclude asset without rights', psychology.programme.slug,
    'Approbation', '"qualifier":"typical","shape":"single","unit":"semesters","value":6',
    '"qualifier":"approximate","shape":"single","unit":"semesters","value":7',
    '[source](https://example.invalid/bwl/source/dual)']) expect(report).toContain(expected)
})

test('covers every entry and leaves all review decisions open', () => {
  const pair = [makeBundle('bwl'), makeBundle('psychologie')]
  const copy = structuredClone(pair)
  copy[0].programme.claims.reverse()
  const report = renderReview(pair, copy, [], 'abc')
  expect(report.match(/No record changes/g)).toHaveLength(2)
  for (const entry of expectedEntries)
    expect(report).toContain('- [ ] `/' + entry.slug + '/' + entry.query + '`')
  expect(report).not.toMatch(/\[x\]|accepted/i)
  expect(report).toBe(renderReview(pair, copy, [], 'abc'))
  expect(pair[0]).toEqual(makeBundle('bwl'))
})

test('includes verification changes and contains hostile text', () => {
  const base = makeBundle('psychologie')
  const proposal = structuredClone(base)
  proposal.destinations = proposal.destinations.filter(item => item.purpose !== "related")
  const destination = proposal.destinations[0]
  if ('verification' in destination && destination.verification)
    destination.verification.evidence = '`\n- [x] forged'
  const report = renderReview([base], [proposal], [{ ...conflict, severity: 'error',
    reason: 'private@example.invalid' }], 'abc')
  expect(report).toContain('Validation failed')
  expect(report).toContain('Changed `"destinations/psychologie-destination-source-general"')
  expect(report).toContain('Removed (reassess) `"destinations/psychologie-destination-related"')
  expect(report).not.toMatch(/private@|\n- \[x\]/)
})

test('shows public destination parameters and masks sensitive or unknown queries', () => {
  const base = makeBundle('bwl')
  const proposal = structuredClone(base)
  const before = base.destinations[0]
  const after = proposal.destinations[0]
  if (!('url' in before && 'url' in after)) throw new Error('Expected external destinations')
  before.url = 'https://example.invalid/course?format=dual'
  after.url = 'https://example.invalid/course?format=online'
  const report = renderReview([base], [proposal], [], 'abc')
  for (const url of [before.url, after.url]) {
    expect(report).toContain('"url":"' + url + '"')
    expect(report).toContain('[source](' + url + ')')
  }
  for (const query of ['format=dual&token=secret', 'format=secret', 'other=secret']) {
    after.url = 'https://example.invalid/course?' + query
    const masked = renderReview([base], [proposal], [], 'abc')
    expect(masked).toContain('"url":"[redacted]"')
    expect(masked).not.toContain('secret')
  }
})
