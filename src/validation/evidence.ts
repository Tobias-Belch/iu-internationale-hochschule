import { isDeepStrictEqual } from 'node:util'
import type { Bundle, Claim, Evidence } from '../data/schema.ts'

export function evidenceFailure(bundle: Bundle, record: Evidence) {
  const { sourceId, retrievedAt, url, snapshotPath, location, excerpt } = record
  const source = bundle.sources.find(item => item.id === sourceId)
  const snapshot = bundle.snapshots.find(item => item.sourceId === sourceId)
  if (!source || source.url !== url || !snapshot || snapshot.url !== url ||
      snapshot.retrievedAt !== retrievedAt || snapshot.snapshotPath !== snapshotPath ||
      snapshotPath !== `data/sources/snapshots/${bundle.programme.slug}/${sourceId}.json`)
    return 'Source, URL, date or snapshot path does not match the saved record'
  if (!snapshot.passages.some(item => item.location === location &&
      item.kind !== 'navigation' && item.text.includes(excerpt)))
    return 'No matching excerpt outside navigation at the cited location'
}

export function claimFailure(bundle: Bundle, claim: Claim) {
  const { programme, sources, evidence } = bundle
  const offering = programme.offerings.find(item => item.id === claim.offeringId)
  if (claim.offeringId && !offering) return 'Unknown offering'
  for (const id of claim.evidenceIds) {
    const record = evidence.find(item => item.id === id)
    if (!record) return 'Missing or invalid evidence'
    const source = sources.find(item => item.id === record.sourceId)
    if (source?.format && offering && source.format !== offering.format)
      return 'Evidence belongs to another study format'
  }
  if (programme.claims.some(other => other.field === claim.field &&
      other.offeringId === claim.offeringId && !isDeepStrictEqual(other.fact, claim.fact)))
    return 'Conflicting observations for this field and scope'
  if (claim.field === 'tuition' && claim.fact.shape !== 'text' &&
      !['eur', 'eur-per-month'].includes(claim.fact.unit))
    return 'Tuition requires a monetary unit'
}
