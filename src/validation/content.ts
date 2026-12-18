import { readFile, realpath } from 'node:fs/promises'
import { resolve } from 'node:path'
import { parseRecord, type Bundle, type Slug, type Statement } from '../data/schema.ts'
import type { Diagnostic } from '../diagnostics/index.ts'
import { imageAvailable } from './assets.ts'
import { claimFailure, evidenceFailure } from './evidence.ts'

export async function validateContent(inputRoot: string, slug: Slug) {
  const diagnostics: Diagnostic[] = []
  function report(rule: string, field: string, reason: string,
    severity: Diagnostic['severity'] = 'error', offering: string | null = null) {
    diagnostics.push({ severity, stage: 'content', rule: 'content.' + rule, programme: slug,
      offering, field, reason, hierarchy: null, viewport: null, entry: null, state: null, element: null })
  }
  const blocked = { bundle: null, diagnostics }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    report('slug', 'slug', 'Invalid programme identifier')
    return blocked
  }
  async function load(path: string, optional = false): Promise<unknown> {
    const file = resolve(inputRoot, path)
    try {
      if (await realpath(file) !== file) throw new Error()
      return JSON.parse(await readFile(file, 'utf8'))
    } catch {
      report('input', path, 'Missing, linked or unreadable JSON', optional ? 'warning' : 'error')
    }
  }
  const dir = 'data/programmes/' + slug
  const raw = await load(dir + '/programme.json')
  let programme: Bundle['programme'] | undefined
  try {
    programme = parseRecord('programme', raw)
    if (programme.slug !== slug) report('slug', 'slug', 'Programme does not match directory')
  } catch (error) {
    report('schema', 'programme', error instanceof Error ? error.message : 'Invalid programme')
  }
  if (slug === 'psychologie' && !programme?.warning)
    report('required-warning', 'warning', 'Psychologie requires a supported qualification restriction')

  async function records<T>(kind: string, path: string, parse: (rows: unknown[]) => T[]) {
    const rows = await load(path)
    if (!Array.isArray(rows)) {
      report('schema', path, 'Expected an array')
      return []
    }
    return rows.flatMap((row, index) => {
      if (kind === 'asset' && !programme?.assetIds.includes(row?.id)) return []
      if (kind === 'source' && row?.programme !== slug) {
        if (row?.id && rows.some(other => other?.programme === slug && other.id === row.id))
          report('duplicate', path + '/' + index, 'Source ID also belongs to another programme')
        return []
      }
      try {
        return parse([row])
      } catch {
        report('schema', path + '/' + index, 'Excluded invalid ' + kind + ' record',
          kind === 'destination' ? 'error' : 'warning')
        return []
      }
    })
  }
  const sources = await records('source', 'data/sources/catalogue.json', rows => parseRecord('source', rows))
  const assets = await records('asset', 'data/assets/catalogue.json', rows => parseRecord('asset', rows))
  const evidence = await records('evidence', dir + '/evidence.json', rows => parseRecord('evidence', rows))
  const destinations = await records('destination', dir + '/destinations.json', rows => parseRecord('destination', rows))
  if (!programme) return blocked
  const bundle: Bundle = { programme, sources, assets, evidence, destinations, snapshots: [] }
  for (const [kind, rows] of Object.entries({ source: sources, asset: assets, evidence, destination: destinations,
    offering: programme.offerings, claim: programme.claims })) {
    const ids = new Set<string>()
    for (const { id } of rows) {
      if (ids.has(id)) report('duplicate', kind, 'Duplicate ID ' + id)
      ids.add(id)
      if (['claim', 'evidence', 'destination'].includes(kind) && !id.startsWith(slug + '-' + kind + '-'))
        report('identifier', id, 'Incorrect programme or kind prefix')
    }
  }
  for (const source of sources) {
    if (!evidence.some(item => item.sourceId === source.id)) continue
    const path = `data/sources/snapshots/${slug}/${source.id}.json`
    try {
      const snapshot = parseRecord('snapshot', await load(path, true))
      if (snapshot.sourceId !== source.id) throw new Error()
      bundle.snapshots.push(snapshot)
    } catch {
      report('snapshot', path, 'Invalid or mismatched snapshot', 'warning')
    }
  }
  bundle.evidence = evidence.filter(item => {
    const reason = evidenceFailure(bundle, item)
    if (reason) report('evidence', item.id, reason, 'warning')
    return !reason
  })
  const supported = new Set<string>()
  for (const claim of programme.claims) {
    const reason = claimFailure(bundle, claim)
    if (!reason) supported.add(claim.id)
    else report('claim', claim.id, reason, 'warning', claim.offeringId)
  }

  function check(statement: Statement, field: string, optional = false, offering?: string) {
    const claims = statement.claimIds.map(id => bundle.programme.claims.find(item => item.id === id))
    // Additional citations can explain the primary fact but cannot replace it.
    // Sections may contain several distinct facts, e.g. curriculum-methods.
    const section = ['overview', 'curriculum', 'careers', 'admission', 'contact'].includes(field)
    const primary = claims.some(claim => claim && (
      claim.field === field || (section && claim.field.startsWith(field + '-')) ||
      (field === 'admissionAdditions' && (claim.field === 'contract' ||
        claim.field === 'admission' || claim.field.startsWith('admission-')))
    ))
    const valid = (optional || primary) && claims.every(claim =>
      claim && supported.has(claim.id) && claim.offeringId === offering)
    if (!valid) report(field === 'warning' ? 'required-warning' : 'support', field,
      (optional ? 'Omitted' : 'Blocked') + ' due to missing, disputed or incorrectly scoped support',
      optional ? 'warning' : 'error', offering)
    return valid
  }
  for (const key of ['name', 'degree', 'intro', 'warning'] as const)
    if (programme[key]) check(programme[key], key)
  for (const key of ['overview', 'curriculum', 'careers', 'admission', 'contact'] as const)
    for (const item of programme[key]) check(item, key)
  for (const key of ['applyIntro', 'exploreIntro'] as const)
    if (programme[key] && !check(programme[key], key, true)) delete programme[key]
  if (programme.faq) {
    programme.faq = programme.faq.filter(item => check(item, 'faq', true))
    if (!programme.faq.length) delete programme.faq
  }
  if (programme.related) programme.related = programme.related.filter(item => {
    if (!check(item.label, 'related', true)) return false
    if (destinations.some(d => d.id === item.destinationId && d.purpose === 'related')) return true
    report('related', item.destinationId, 'Omitted unresolved related destination', 'warning')
    return false
  })
  for (const item of programme.offerings) {
    for (const purpose of ['application', 'information'] as const) {
      const field = `${purpose}DestinationId` as const
      const id = item[field]
      if (!id) continue
      if (!destinations.some(d => d.id === id && d.purpose === purpose &&
          d.expectedProgramme === slug && d.expectedFormat === item.format)) {
        report('destination', field, 'Removed unresolved or mismatched destination', 'warning', item.id)
        delete item[field]
      }
    }
    for (const key of ['duration', 'tuition', 'availability'] as const) check(item[key], key, false, item.id)
    for (const addition of item.admissionAdditions) check(addition, 'admissionAdditions', false, item.id)
    item.benefits = item.benefits.filter(value => check(value, 'benefits', true, item.id))
  }
  bundle.assets = []
  for (const id of programme.assetIds) {
    const asset = assets.find(item => item.id === id)
    if (asset && asset.claimIds.every(key => supported.has(key)) && await imageAvailable(inputRoot, asset))
      bundle.assets.push(asset)
    else report('asset', id, 'Excluded image without valid metadata, rights, support or local file', 'warning')
  }
  programme.assetIds = bundle.assets.map(item => item.id)
  if (!bundle.assets.length) report('image', 'assetIds', 'At least one suitable image is required')
  programme.claims = programme.claims.filter(item => supported.has(item.id))
  report('meaning', 'claims', 'Review meaning, conflicting passages, qualifiers, restrictions and campus implications', 'review-required')
  report('rights', 'assetIds', 'Review permission, relevance, attribution and alternative text', 'review-required')
  return diagnostics.some(item => item.severity === 'error') ? blocked : { bundle, diagnostics }
}
