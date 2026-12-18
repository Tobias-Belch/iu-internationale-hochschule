import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, expect, test } from 'vitest'
import { makeBundle } from '../fixtures/index.ts'
import { auditLinks } from '../../src/validation/links.ts'
import { resolveApplication } from '../../src/data/destinations.ts'

const root = mkdtempSync(join(tmpdir(), 'audit-'))
afterAll(() => rmSync(root, { recursive: true }))
mkdirSync(join(root, 'psychologie'))
writeFileSync(join(root, 'psychologie/index.html'), '<main id="programme"></main>')
writeFileSync(join(root, 'style.css'), '')
const direct = '<a data-primary data-destination="bwl-destination-application-dual" href="https://example.invalid/bwl/dual">Jetzt bewerben</a>'
const fallback = '<a data-primary href="#study-formats">Zum Studienmodell</a><section id="study-formats"></section>'
const related = '<div data-slot="related-links"><a href="../psychologie/?intent=explore">Psychologie</a></div>'

function fixture(prefix = '/') {
  const b = makeBundle('bwl')
  const dual = b.programme.offerings.find(o => o.format === 'dual')!
  const target = resolveApplication(dual, b.destinations)
  if (!target || target.purpose !== 'application' || !target.verification) throw Error('Expected verified application')
  const url = new URL(prefix + 'bwl/?intent=apply&format=dual&private=hidden', 'https://local.invalid')
  return { b, dual, target, verification: target.verification, url,
    audit: (html: string) => auditLinks(root, [b, makeBundle('psychologie')], 'bwl', url, html) }
}

test.each(['/', '/project/'])('resolves active links under %s', prefix => {
  const { audit, url } = fixture(prefix)
  const html = direct + related + '<link href="../style.css"><a href="#here">Hier</a><p id="here"></p>'
    + '<template><a href="#missing"></a></template>'
  expect(audit(html)).toEqual([])
  for (const broken of ['../missing.css', '/style.css', '#absent', '../../../style.css']) {
    expect(audit(direct + '<img src="' + broken + '">')).toContainEqual(expect.objectContaining({ rule: 'link.missing' }))
  }
  expect(audit(direct + related.replace('explore', 'explore&format=dual'))).toMatchObject([{
    rule: 'link.unsupported-format', element: '[data-slot=related-links] a',
  }])
  url.searchParams.set('format', 'virtual')
  url.searchParams.delete('intent')
  expect(audit(related.replace('explore', 'explore&format=virtual'))).toEqual([])
  expect(audit(related)).toHaveLength(1)
})

test('requires a dated consistent application record and a labelled fallback', () => {
  const { audit, b, dual, verification, target } = fixture()
  expect(target.url).toBe('https://example.invalid/bwl/dual')
  const original = structuredClone(verification)
  for (const patch of [{ result: 'failed' }, { observedPurpose: 'advice' }, { observedProgramme: 'psychologie' },
    { observedFormat: 'virtual' }, { status: 404 }, { fragment: 'missing' }, { redirects: ['https://example.invalid/other'] }]) {
    Object.assign(verification, original, patch)
    expect(resolveApplication(dual, b.destinations)).toBeNull()
  }
  delete target.verification
  expect(audit(fallback)).toEqual([])
  expect(audit(fallback.replace('Zum Studienmodell', 'Jetzt bewerben'))).toHaveLength(1)
  b.destinations = b.destinations.filter(d => d !== target)
  expect(audit(direct)).toMatchObject([{ rule: 'destination.unverified', element: '[data-primary]',
    programme: 'bwl', offering: 'bwl-dual', hierarchy: 'conversion' }])
  expect(JSON.stringify(audit(direct))).not.toContain('hidden')
})

test('follows claim through evidence to the exact verified public URL', () => {
  const { audit, b } = fixture()
  const e = b.evidence[0]
  const html = direct + `<a data-claim="${b.programme.claims[0].id}" href="#evidence-${e.id}">Quelle</a>
    <p id="evidence-${e.id}"><a href="${e.url}">Nachweis</a></p>`
  expect(audit(html)).toEqual([])
  expect(audit(html.replace(e.url, e.url + '/wrong')).length).toBeGreaterThan(0)
  b.destinations = b.destinations.filter(d => d.purpose !== 'source')
  expect(audit(html)).toMatchObject([{ rule: 'destination.unverified' }])
})

test.each(['/', '/project/'])('checks each nested claim independently under %s', prefix => {
  const { audit, b } = fixture(prefix)
  const [first, second] = b.programme.claims
  const entries = b.evidence.slice(0, 2).map(e =>
    `<p id="evidence-${e.id}"><a href="${e.url}">Nachweis</a></p>`).join('')
  const marker = `<a href="#evidence-${first.evidenceIds[0]}">Quelle 1</a>`
  const html = direct + `<section id="curriculum"></section>
    <span data-claim="${first.id}">${marker}
      <span data-claim="${second.id}"><a href="#evidence-${second.evidenceIds[0]}">Quelle 2</a></span>
    </span>` + entries
  expect(audit(html)).toEqual([])
  for (const replacement of ['', '<a href="#curriculum">Quelle 1</a>', `<span data-claim="${first.id}">${marker}</span>`])
    expect(audit(html.replace(marker, replacement))).toMatchObject([{ rule: 'link.citation' }])
})
