import type { Format, Programme, Slug } from '../data/schema.ts'
import type { Diagnostic } from '../diagnostics/index.ts'
import { failure, type Variant } from './matrix.ts'

export function checkCoverage(expected: Slug[], programmes: Programme[], observed: Variant[]): Diagnostic[] {
  const errors: Diagnostic[] = []
  function reject(rule: string, reason: string, slug: Slug | null, variant?: Variant) {
    errors.push(failure('coverage', rule, reason, slug, variant))
  }
  if (!expected.length) reject('empty', 'Select at least one programme.', null)
  for (const { slug } of programmes) {
    if (!expected.includes(slug)) reject('extra-programme', 'Unexpected reviewed programme.', slug)
  }
  const required = new Map<string, Variant>()
  for (const slug of new Set(expected)) {
    const matches = programmes.filter(p => p.slug === slug)
    if (!matches.length) reject('missing-programme', 'Supply the required programme.', slug)
    if (matches.length > 1 || expected.indexOf(slug) !== expected.lastIndexOf(slug)) {
      reject('duplicate-programme', 'Select each programme exactly once.', slug)
    }
    const formats = matches.flatMap(p => p.offerings.map(o => o.format))
    if (!formats.length) reject('empty-offerings', 'Provide at least one offering.', slug)
    if (new Set(formats).size !== formats.length) reject('duplicate-offering', 'Repeat format in programme.', slug)
    const mandatory: Format[] = slug === 'bwl' ? ['dual', 'virtual'] : slug === 'psychologie' ? ['virtual'] : []
    for (const format of mandatory) {
      if (!formats.includes(format)) {
        const error = failure('coverage', 'missing-offering', 'Provide the mandatory offering.', slug)
        errors.push({ ...error, offering: slug + '-' + format })
      }
    }
    if (slug === 'psychologie' && formats.includes('dual')) {
      reject('unsupported-format', 'Psychologie supports virtual study only.', slug)
    }

    // Build the oracle independently of matrix(), including absent mandatory formats.
    const supported = mandatory.length ? mandatory : formats
    for (const format of new Set([null, ...supported])) {
      for (const [hierarchy, intent] of [['balanced', ''], ['conversion', 'apply'], ['exploration', 'explore']] as const) {
        const params = [intent && 'intent=' + intent, format && 'format=' + format].filter(Boolean)
        const path = slug + '/' + (params.length ? '?' + params.join('&') : '')
        required.set(path, { slug, format, hierarchy, path })
      }
    }
  }
  const seen = new Set<string>()
  for (const variant of observed) {
    const item = required.get(variant.path)
    if (!item || item.slug !== variant.slug || item.format !== variant.format || item.hierarchy !== variant.hierarchy) {
      reject('unexpected', 'Unexpected entry or mismatched path.', variant.slug, variant)
    } else if (seen.has(item.path)) {
      reject('duplicate', 'Variant observed more than once.', item.slug, item)
    } else seen.add(item.path)
  }
  for (const item of required.values()) {
    if (!seen.has(item.path)) reject('missing', 'Required variant was not observed.', item.slug, item)
  }
  return errors
}
