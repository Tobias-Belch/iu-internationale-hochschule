import { resolveEntryContext, type EntryRules } from '../personalisation/context.ts'
import type { Presentation } from '../personalisation/presentation.ts'

export type PageRules = EntryRules & {
  variants: Record<string, Pick<Presentation, 'sections' | 'defaults'>>
}

export type EntryDocument = Document & {
  programmeEntry?: null | {
    key: string
    rules: PageRules
    expired: () => boolean
    reveal: () => void
  }
}

export function initialise(document: EntryDocument, url: URL): void {
  if (document.programmeEntry !== undefined) return
  document.programmeEntry = null
  const root = document.documentElement
  const view = document.defaultView!
  const reveal = () => {
    document.programmeEntry = null
    root.style.removeProperty('visibility')
    view.removeEventListener('error', reveal)
  }

  try {
    const rules: PageRules = JSON.parse(document.querySelector(
      'script#entry-rules[type="application/json"]',
    )!.textContent!)
    const { intent, format } = resolveEntryContext(url, rules)
    const hierarchy = intent === 'apply' ? 'conversion' : intent === 'explore' ? 'exploration' : 'balanced'
    const key = hierarchy + '-' + (format ?? 'none')
    if (key === 'balanced-none' || rules.variants[key]?.defaults.format !== format) return

    const start = view.performance.now()
    const expired = () => view.performance.now() - start >= 500
    document.programmeEntry = { rules, key, expired, reveal }
    view.addEventListener('error', reveal)
    view.setTimeout(() => {
      if (document.programmeEntry) reveal()
    }, 500)
    root.style.visibility = 'hidden'
  } catch {
    reveal()
  }
}
