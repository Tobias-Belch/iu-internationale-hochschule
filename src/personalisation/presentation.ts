import { resolveApplication, verified } from '../data/destinations.ts'
import type { Bundle, Destination, Format, Offering, Slug, Statement } from '../data/schema.ts'
import type { EntryContext } from './context.ts'
import type { Hierarchy, hierarchies } from './hierarchies.ts'

export type ActionRef = {
  label: string
  primary: boolean
  href: string
  destinationId: Destination['id'] | null
}

export type Presentation = {
  hierarchy: Hierarchy
  sections: string[]
  navigation: { id: string, label: string }[]
  intro: Statement
  benefit: Statement | null
  primary: ActionRef
  cards: { offering: Offering, action: ActionRef }[]
  defaults: { programme: Slug, format: Format | null }
  related: { label: Statement, href: string }[]
}

const labels = {
  overview: 'Überblick', careers: 'Karriere', 'study-formats': 'Studienmodelle',
  curriculum: 'Studieninhalte', admission: 'Zulassung', related: 'Ähnliche Studiengänge',
  faq: 'Häufige Fragen', contact: 'Kontakt',
}

function jump(label: string, href: string): ActionRef {
  return { label, href, primary: true, destinationId: null }
}

function offeringAction(offering: Offering, destinations: Destination[], primary: boolean): ActionRef {
  const application = resolveApplication(offering, destinations)
  if (application?.purpose === 'application') {
    const label = offering.format === 'dual'
      ? 'Jetzt fürs duale Studium bewerben' : 'Jetzt fürs Fernstudium bewerben'
    return { label, primary, href: application.url, destinationId: application.id }
  }

  const label = 'Zum Studienmodell'
  if (primary) return jump(label, '#study-formats')
  const matches = destinations.filter(d => d.id === offering.informationDestinationId)
  const info = matches[0]
  if (matches.length === 1 && info.purpose === 'information' && verified(info)
    && info.expectedFormat === offering.format
    && offering.id === `${info.expectedProgramme}-${offering.format}`) {
    return { label, primary, href: info.url, destinationId: info.id }
  }
  return { label, primary, href: `#offering-${offering.format}`, destinationId: null }
}

export function resolvePresentation(
  { programme, destinations }: Bundle, entry: EntryContext, orders: typeof hierarchies,
): Presentation {
  const { offerings, slug } = programme
  const selected = offerings.find(o => o.format === entry.format)
  const format = selected?.format ?? null
  // A sole offering resolves the application, but does not imply a preference.
  const sole = offerings.length === 1 ? offerings[0] : undefined
  const active = selected ?? sole
  const hierarchy = entry.intent === 'apply' ? 'conversion'
    : entry.intent === 'explore' ? 'exploration' : 'balanced'

  const related = (programme.related ?? []).flatMap(({ label, destinationId }) => {
    const target = destinations.find(d => d.id === destinationId)
    if (target?.purpose !== 'related') return []
    const preference = format && target.formats.includes(format) ? `&format=${format}` : ''
    return [{ label, href: `../${target.programme}/?intent=explore${preference}` }]
  })
  const sections = orders[hierarchy].filter(id =>
    (id !== 'faq' || programme.faq?.length) && (id !== 'related' || related.length))
  const navigation = sections.flatMap(id => id === 'hero' ? [] : [{ id, label: labels[id] }])
  const ordered = selected ? [selected, ...offerings.filter(o => o !== selected)] : offerings
  const cards = ordered.map(offering => ({
    offering, action: offeringAction(offering, destinations, false),
  }))

  let intro = programme.intro
  let primary: ActionRef
  if (hierarchy === 'conversion') {
    intro = programme.applyIntro ?? intro
    primary = active ? offeringAction(active, destinations, true)
      : jump('Studienmodell wählen', '#study-formats')
  } else if (hierarchy === 'exploration') {
    intro = programme.exploreIntro ?? intro
    primary = jump('Studieninhalte entdecken', '#curriculum')
  } else {
    const label = sole?.format === 'dual' ? 'Duales Studium' : 'Fernstudium'
    primary = jump(sole ? label : 'Studienmodelle vergleichen', '#study-formats')
  }

  return {
    hierarchy, sections, navigation, intro, benefit: selected?.benefits[0] ?? null,
    primary, cards, defaults: { programme: slug, format }, related,
  }
}
