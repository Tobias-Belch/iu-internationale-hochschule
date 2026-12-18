import { expect, it } from 'vitest'
import { expectedEntries, makeBundle } from '../fixtures/index.ts'
import { matrix } from '../../src/validation/matrix.ts'
import { checkCoverage } from '../../src/validation/coverage.ts'
import { checkHtml } from '../../src/validation/html.ts'

const pilot = ['bwl', 'psychologie']
const pair = [makeBundle('bwl').programme, makeBundle('psychologie').programme]
const entries = matrix(pair)

it('matches every independently specified entry and supports explicit sets', () => {
  expect(entries).toEqual(expectedEntries.map(({ slug, hierarchy, format, query }) =>
    ({ slug, hierarchy, format, path: slug + '/' + query })))
  expect(checkCoverage(pilot, pair, entries)).toEqual([])
  expect(checkCoverage(['bwl'], pair.slice(0, 1), entries.slice(0, 9))).toEqual([])
  const extra = ['soziale-arbeit', 'gesundheitsmanagement', 'wirtschaftspsychologie']
  const all = [...pair, ...extra.map(slug => ({ ...pair[0], slug,
    offerings: pair[0].offerings.map(o => ({ ...o, id: slug + '-' + o.format })) }))]
  const submission = [...pilot, ...extra]
  expect(matrix(all)).toHaveLength(42)
  expect(checkCoverage(submission, all, matrix(all))).toEqual([])
  expect(checkCoverage(submission, pair, entries)).toContainEqual(expect.objectContaining({
    programme: extra[2], rule: 'coverage.missing-programme',
  }))
})

it('preserves independent minima and distinguishes substitutions from omissions', () => {
  const reduced = structuredClone(pair)
  reduced[0].offerings.pop()
  const errors = checkCoverage(pilot, reduced, matrix(reduced))
  expect(errors).toContainEqual(expect.objectContaining({ rule: 'coverage.missing-offering', offering: 'bwl-dual' }))
  expect(errors.filter(e => e.rule === 'coverage.missing')).toHaveLength(3)
  const observed = entries.slice(1)
  observed.push(entries[1], { ...entries[0], path: 'unexpected/' })
  expect(checkCoverage(pilot, pair, observed).map(e => e.rule).sort())
    .toEqual(['coverage.duplicate', 'coverage.missing', 'coverage.unexpected'])
  expect(checkCoverage(pilot, pair, entries.slice(0, 9))).toHaveLength(6)
})

const bundle = makeBundle('psychologie')
const variant = entries[9]
const warning = bundle.programme.warning!
function statement(id: string) {
  const evidence = bundle.evidence.find(e => e.id === bundle.programme.claims.find(c => c.id === id)!.evidenceIds[0])!
  return '<span data-claim="' + id + '">' + evidence.excerpt +
    '<a href="#evidence-' + evidence.id + '">Quelle</a></span>'
}
const restriction = statement(warning.claimIds[0])
const action = '<a data-primary href="#study-formats">Studienmodelle</a>'
const page = `<!DOCTYPE html><html lang="de"><head><title>Psychologie</title></head>
<body><main id="programme"><section id="hero"><h1>Psychologie</h1>
${restriction}<div data-slot="primary">${action}</div></section>
<section id="study-formats"><h2>Studienmodelle</h2><img src="a.svg" alt="">
${bundle.programme.claims.filter(c => c.field !== 'warning').map(c => statement(c.id)).join('')}
<button type="button">Mehr</button></section>
<section id="sources"><h2>Quellen</h2>
${bundle.evidence.map(e => '<p id="evidence-' + e.id + '"><a href="' + e.url + '">Quelle</a></p>').join('')}
</section></main></body></html>`

it('accepts a sourced German document including decorative images', () => {
  expect(checkHtml(page, variant, bundle)).toEqual([])
})

it.each([
  [restriction, '', 'warning'],
  [restriction, '<a href="#brochure">Broschüre</a>' + restriction, 'warning'],
  [restriction, '<a href="./#brochure">Broschüre</a>' + restriction, 'warning'],
  ['href="#evidence-', 'href="#wrong-', 'marker'],
  ['Mehr', '', 'name'],
  ['alt=""', '', 'wcag/h37'],
  ['lang="de"', 'lang=""', 'language'],
  ['<main', '<main hidden', 'main'],
  ['<h2>', '<h4>', 'heading'],
  ['<section', '<section role="imaginary"', 'role'],
  ['<button', '<button aria-expanded="maybe"', 'aria'],
  ['<button', '<button aria-fake="true"', 'aria'],
  ['<button', '<button aria-checked="true"', 'aria'],
  [action, action + action, 'primary'],
  ['#study-formats', '../psychologie/?intent=explore&amp;format=dual', 'unsupported-link'],
  ['<button', '<p><div></div></p><button', 'close-order'],
])('rejects %s changed to %s', (before, after, rule) => {
  expect(checkHtml(page.replace(before, after), variant, bundle)).toContainEqual(expect.objectContaining({
    severity: 'error', rule: 'html.' + rule, programme: 'psychologie', hierarchy: 'balanced',
  }))
})

it('checks active personalised fragments in context and keeps private text out of diagnostics', () => {
  const slots = ['intro', 'benefit', 'cards']
  const live = slots.map(slot => '<div data-slot="' + slot + '"></div>').join('')
  const alternatives = [...slots, 'primary'].map(slot =>
    '<template data-slot="' + slot + '" data-variant="conversion-virtual">' +
    (slot === 'primary' ? action : '') + '</template>').join('')
  const document = page.replace('</main>', live + '</main>' + alternatives)
  expect(checkHtml(document, entries[12], bundle)).toEqual([])
  const broken = document.replace(action + '</template>', '<input type="text" value="private@example.invalid"></template>')
  const errors = checkHtml(broken, entries[12], bundle)
  expect(errors).toContainEqual(expect.objectContaining({ rule: 'html.primary', hierarchy: 'conversion', offering: 'psychologie-virtual' }))
  expect(JSON.stringify(errors)).not.toContain('private')
})

it('rejects a personalised entry after every alternative has been removed', () => {
  expect(checkHtml(page, entries[12], bundle)).toContainEqual(expect.objectContaining({
    rule: 'html.fragment', hierarchy: 'conversion', offering: 'psychologie-virtual',
  }))
})

it.each(['hidden', 'inert', 'aria-hidden="true"'])('ignores wording inside %s even with visible markers', attribute => {
  const obscure = (text: string) => page.replace(text, '<span ' + attribute + '>' + text + '</span>')
  expect(checkHtml(obscure(warning.text), variant, bundle)).toContainEqual(expect.objectContaining({ rule: 'html.warning' }))
  expect(checkHtml(obscure(bundle.programme.overview[0].text), variant, bundle))
    .toContainEqual(expect.objectContaining({ rule: 'html.statement' }))
})
