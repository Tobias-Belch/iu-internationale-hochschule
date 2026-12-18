import type { Format, Programme, Slug } from '../data/schema.ts'
import type { Diagnostic } from '../diagnostics/index.ts'

const intents = { balanced: null, conversion: 'apply', exploration: 'explore' } as const
export type Variant = {
  slug: Slug
  hierarchy: keyof typeof intents
  format: Format | null
  path: string
}

export function matrix(programmes: Programme[]): Variant[] {
  const variants: Variant[] = []
  for (const { slug, offerings } of programmes) {
    for (const hierarchy of Object.keys(intents) as Variant['hierarchy'][]) {
      for (const format of [null, ...offerings.map(item => item.format)]) {
        const query = new URLSearchParams()
        const intent = intents[hierarchy]
        if (intent) query.set('intent', intent)
        if (format) query.set('format', format)
        variants.push({ slug, hierarchy, format, path: slug + '/' + (query.size ? '?' + query : '') })
      }
    }
  }
  return variants
}

export function failure(stage: string, rule: string, reason: string, programme: Slug | null,
  variant?: Variant, element: string | null = null): Diagnostic {
  return {
    severity: 'error', stage, rule: stage + '.' + rule, programme, reason, element,
    hierarchy: variant?.hierarchy ?? null, viewport: null, state: 'initial', field: null,
    offering: variant?.format ? programme + '-' + variant.format : null,
    entry: variant ? { intent: intents[variant.hierarchy], format: variant.format, section: null } : null,
  }
}
