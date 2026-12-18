import { expect, test } from 'vitest'
import { expectedEntries, makeBundle } from '../fixtures/index.ts'
import { resolveEntryContext } from '../../src/personalisation/context.ts'
import { hierarchies } from '../../src/personalisation/hierarchies.ts'
import { resolvePresentation } from '../../src/personalisation/presentation.ts'

test.each(expectedEntries)('$slug$query follows the journey', row => {
  const bundle = makeBundle(row.slug)
  const { programme: p } = bundle
  const rules = { formats: p.offerings.map(o => o.format), sections: [...row.sections] }
  const url = new URL('https://example.invalid/' + row.slug + row.query + '#careers')
  const original = url.href
  const before = structuredClone({ bundle, rules, hierarchies })
  const entry = resolveEntryContext(url, rules)
  const copy = { ...entry }
  const result = resolvePresentation(bundle, entry, hierarchies)
  expect(entry.section).toBe('careers')
  expect(result.hierarchy).toBe(row.hierarchy)
  expect(result.sections).toEqual(row.sections)
  expect(result.navigation.map(n => n.id)).toEqual(row.sections.slice(1))
  expect(result.navigation.every(n => n.label)).toBe(true)
  expect(result.primary).toMatchObject({ href: row.primaryHref, primary: true })
  expect(result.intro).toBe({
    conversion: p.applyIntro, balanced: p.intro, exploration: p.exploreIntro,
  }[row.hierarchy])
  const selected = p.offerings.find(o => o.format === row.format)
  expect(result.benefit).toBe(selected?.benefits[0] ?? null)
  expect(result.defaults).toEqual({ programme: row.slug, format: row.format })
  expect(result.cards[0].offering).toBe(selected ?? p.offerings[0])
  expect(result.cards).toHaveLength(p.offerings.length)
  for (const { offering, action } of result.cards) {
    expect(action).toMatchObject({ primary: false, destinationId: offering.applicationDestinationId })
  }
  const target = row.slug === 'bwl' ? 'psychologie' : 'bwl'
  const suffix = row.format === 'virtual' ? '&format=virtual' : ''
  expect(result.related[0].href).toBe(`../${target}/?intent=explore${suffix}`)
  expect({ bundle, rules, hierarchies }).toEqual(before)
  expect(entry).toEqual(copy)
  expect(url.href).toBe(original)
})

test.each([
  ['?intent=unknown&format=dual#sources', null, 'dual', 'sources'],
  ['?intent=apply&format=Dual#FAQ', 'apply', null, null],
  ['?intent=Apply&format=virtual#faq', null, 'virtual', 'faq'],
  ['?Intent=apply&Format=virtual#brochure', null, null, 'brochure'],
  ['?intent=apply&intent=apply&format=dual', null, 'dual', null],
  ['?intent=explore&intent=apply&format=virtual', null, 'virtual', null],
  ['?intent=apply&format=dual&format=dual', 'apply', null, null],
  ['?intent=explore&format=virtual&format=dual', 'explore', null, null],
  ['?intent=&format=#unknown', null, null, null],
  ['?x=apply&intent=explore&format=dual#<script>', 'explore', 'dual', null],
])('validates independently %s', (suffix, intent, format, section) => {
  const url = new URL('https://example.invalid/' + suffix)
  expect(resolveEntryContext(url, {
    formats: ['dual', 'virtual'], sections: ['faq', 'brochure', 'sources'],
  })).toEqual({ intent, format, section })
})

test('unsupported dual keeps conversion and the sole verified application', () => {
  const bundle = makeBundle('psychologie')
  const entry = resolveEntryContext(new URL('https://example.invalid/?intent=apply&format=dual#faq'),
    { formats: ['virtual'], sections: ['hero'] })
  expect(entry).toEqual({ intent: 'apply', format: null, section: null })
  expect(resolvePresentation(bundle, entry, hierarchies)).toMatchObject({
    hierarchy: 'conversion', benefit: null, defaults: { format: null },
    primary: { href: 'https://example.invalid/psychologie/virtual' },
  })
  expect(resolvePresentation(bundle, { ...entry, intent: null }, hierarchies).primary.label)
    .toBe('Fernstudium')
})

test('omits missing alternatives and falls back by purpose and exact offering', () => {
  const bundle = makeBundle('bwl')
  const p = bundle.programme
  delete p.applyIntro
  delete p.related
  const dual = p.offerings.find(o => o.format === 'dual')!
  const virtual = p.offerings.find(o => o.format === 'virtual')!
  dual.applicationDestinationId = virtual.applicationDestinationId
  const resolve = () => resolvePresentation(bundle,
    { intent: 'apply', format: 'dual', section: null }, hierarchies)
  const result = resolve()
  expect(result.intro).toBe(p.intro)
  expect(result.sections).not.toContain('related')
  expect(result.navigation.map(n => n.id)).not.toContain('related')
  expect(result.primary).toEqual({
    label: 'Zum Studienmodell', href: '#study-formats', destinationId: null, primary: true,
  })
  expect(result.cards[0].action.destinationId).toBe(dual.informationDestinationId)
  dual.informationDestinationId = virtual.informationDestinationId
  expect(resolve().cards[0].action.href).toBe('#offering-dual')
})
