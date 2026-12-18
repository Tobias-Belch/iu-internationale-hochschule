import type { Bundle } from '../data/schema.ts'
import type { Diagnostic } from '../diagnostics/index.ts'

// Compare original JSON, then escape for GitHub. Inputs must already be sanitised.
function canonical(value: unknown): string {
  return JSON.stringify(value, (_, item) => item && typeof item === 'object' && !Array.isArray(item)
    ? Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]])) : item)
}

function publicUrl(value: string) {
  if (!/^https:\/\/[a-z0-9.-]+\/[a-z0-9./_~-]*(?:\?[a-z=&]+)?(?:#[a-z0-9._~-]+)?$/i.test(value)
    || /\d{7,}/.test(value)) return false
  const query = value.split('#')[0].split('?')[1]
  return !query || query.split('&').every(part =>
    /^(?:format=(?:dual|virtual|online)|intent=(?:explore|apply))$/.test(part))
}

function clean(value: string) {
  if (/@|%40|[?&][^\s]*=|\b(?:token|password|email|phone)\s*[:=]|\d{7,}/i.test(value)
    && !/^[a-f0-9]{40}$/.test(value)) return '[redacted]'
  return value.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ').replaceAll('`', '\\u0060')
}

function code(value: unknown) {
  return '`' + JSON.stringify(JSON.parse(canonical(value)), (key, v) => {
    if (typeof v !== 'string') return v
    if ((key === 'url' || key === 'finalUrl') && publicUrl(v)) return v
    return clean(v)
  }) + '`'
}

function source(url: string) {
  return publicUrl(url)
    ? ' [source](' + url + ')' : ''
}

function fields(bundle?: Bundle) {
  const rows = new Map<string, { value: unknown, links: string }>()
  function add(key: string, value: unknown, links = '') {
    if (rows.has(key)) throw new Error('Duplicate review record')
    rows.set(key, { value, links })
  }
  if (!bundle) return rows
  function references(value: unknown): string {
    if (Array.isArray(value)) return value.map(references).join('')
    if (!value || typeof value !== 'object') return ''
    if ('claimIds' in value && Array.isArray(value.claimIds))
      return value.claimIds.map(id => {
        const claim = bundle?.programme.claims.find(item => item.id === id)
        return claim ? evidenceLinks(claim.evidenceIds) : ' missing claim'
      }).join('')
    return Object.values(value).map(references).join('')
  }
  function evidenceLinks(ids: string[]) {
    return ids.map(id => {
      const evidence = bundle?.evidence.find(item => item.id === id)
      return evidence ? source(evidence.url) + ' ' + code(evidence.location) : ' missing evidence'
    }).join('')
  }
  const { claims, offerings, ...shared } = bundle.programme
  for (const [field, value] of Object.entries(shared)) add(field, value, references(value))
  for (const { id, ...record } of offerings)
    for (const [field, value] of Object.entries(record)) add(id + '/' + field, value, references(value))
  for (const claim of claims) {
    const links = evidenceLinks(claim.evidenceIds)
    add([claim.offeringId ?? 'shared', claim.field, claim.id].join('/'), claim, links)
  }
  for (const kind of ['assets', 'evidence', 'sources', 'destinations'] as const)
    for (const item of bundle[kind])
      add(kind + '/' + item.id, item, 'url' in item ? source(item.url) : '')
  return rows
}

function compare(base?: Bundle, proposal?: Bundle) {
  const before = fields(base)
  const after = fields(proposal)
  const lines: string[] = []
  for (const key of [...new Set([...before.keys(), ...after.keys()])].sort()) {
    const old = before.get(key)
    const next = after.get(key)
    if (canonical(old?.value) === canonical(next?.value)) continue
    const action = !old ? 'Added' : !next ? 'Removed (reassess)' : 'Changed'
    lines.push('- ' + action + ' ' + code(key))
    if (old) lines.push('  - Previous ' + code(old.value) + old.links)
    if (next) lines.push('  - Proposed ' + code(next.value) + next.links)
  }
  return lines.length ? lines : ['No record changes.']
}

function editorial({ programme }: Bundle) {
  const lines: string[] = []
  for (const intent of ['', 'apply', 'explore']) {
    for (const format of ['', ...programme.offerings.map(item => item.format)]) {
      const query = new URLSearchParams()
      if (intent) query.set('intent', intent)
      if (format) query.set('format', format)
      const path = '/' + programme.slug + '/' + (query.size ? '?' + query : '')
      lines.push('- [ ] `' + path + '` · Observed ___ · Findings ___')
    }
  }
  return lines
}

export function renderReview(base: Bundle[], proposed: Bundle[], diagnostics: Diagnostic[], revision: string): string {
  const lines = ['## Content review pending', '', 'Commit ' + code(revision) + ' · Reviewer ___',
    'Repeat affected checks after edits. Record expected and observed results and open findings.',
    '', '### Validation, disputes and omissions', '',
    diagnostics.some(d => d.severity === 'error') ? 'Validation failed.' : 'No errors supplied. Confirm complete validation separately.',
    ...diagnostics.map(d => '- ' + code(d)).sort(),
    'Block unsupported essential facts. Explain every removal and disputed optional omission before acceptance.']
  const slugs = [...new Set([...base, ...proposed].map(b => b.programme.slug))].sort()
  for (const slug of slugs) {
    const old = base.find(b => b.programme.slug === slug)
    const next = proposed.find(b => b.programme.slug === slug)
    lines.push('', '### ' + slug, '', ...compare(old, next))
    if (!next) continue
    for (const asset of next.assets)
      if (!asset.rights?.trim()) lines.push('- Exclude asset without rights ' + code(asset.id))
    lines.push('', '#### Editorial checks', '',
      'Expected for each entry: supported facts, qualifiers and restrictions, natural German (Du), relevant permitted images, consistent design, one clear action and personalisation without pressure.',
      '', ...editorial(next))
  }
  lines.push('', '### Manual accessibility', '',
    'Expected throughout: keyboard access, visible focus, logical reading and heading order, screen reader announcements, resizing and reflow without loss. Repeat for distinct implementations.',
    '', ...['Initial order, warning and primary action', 'Section links and fragment focus', 'Format changes and personalised defaults',
      'Brochure form, errors, correction and simulated success', 'History, reload and invalid entries', 'Script-free fallback and inert form',
      'BWL walkthrough on mobile', 'BWL walkthrough on desktop'].map(item => '- [ ] ' + item + ' · Observed ___ · Findings ___'),
    '', '### Local preview', '', 'Run `npm run check` and `npm run preview` for integrated pages. Open each path above at the printed origin.',
    'For isolated proposals use `node scripts/preview-proposal.ts --root . --pages ' + proposed.map(b => b.programme.slug).join(' ') + '`.', '')
  return lines.join('\n')
}
