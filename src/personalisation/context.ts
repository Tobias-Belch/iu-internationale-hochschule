import type { Format } from '../data/schema.ts'

export type EntryRules = { formats: Format[], sections: string[] }
export type EntryContext = {
  intent: 'apply' | 'explore' | null
  format: Format | null
  section: string | null
}

export function resolveEntryContext(url: URL, programme: EntryRules): EntryContext {
  const intents = url.searchParams.getAll('intent')
  const formats = url.searchParams.getAll('format')
  const section = url.hash.slice(1)
  return {
    intent: intents.length === 1 && (intents[0] === 'apply' || intents[0] === 'explore')
      ? intents[0] : null,
    format: formats.length === 1 && (formats[0] === 'dual' || formats[0] === 'virtual')
      && programme.formats.includes(formats[0]) ? formats[0] : null,
    section: section && programme.sections.includes(section) ? section : null,
  }
}
