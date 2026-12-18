import type { Destination, Offering } from './schema.ts'

type External = Exclude<Destination, { purpose: 'related' }>

// Inputs have passed schema validation. Check consistency without consulting the clock.
export function verified(target: Destination): target is External {
  if (target.purpose === 'related') return false
  const v = target.verification
  if (!v || v.result !== 'verified' || !v.date || !v.evidence.trim()
    || !v.status || v.status < 200 || v.status >= 300 || !v.finalUrl
    || v.observedPurpose !== target.purpose
    || (target.expectedProgramme && target.expectedProgramme !== v.observedProgramme)
    || (target.expectedFormat && target.expectedFormat !== v.observedFormat)) return false

  const urls = [target.url, ...v.redirects].map(value => URL.parse(value))
  if (urls.some(url => !url || url.protocol !== 'https:' || url.username || url.password)) return false
  const last = urls.at(-1)
  return last?.href === v.finalUrl && v.fragment === (last.hash ? 'present' : 'none')
    && (!urls[0]?.hash || !!last.hash)
}

export function resolveApplication(offering: Offering, destinations: Destination[]): Destination | null {
  const matches = destinations.filter(d => d.id === offering.applicationDestinationId)
  const target = matches[0]
  return matches.length === 1 && target.purpose === 'application'
    && target.expectedFormat === offering.format
    && offering.id === `${target.expectedProgramme}-${offering.format}`
    && verified(target) ? target : null
}
