import { readFileSync, realpathSync, statSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { load } from 'cheerio'
import type { Bundle, Slug } from '../data/schema.ts'
import { resolveApplication, verified } from '../data/destinations.ts'
import type { Diagnostic } from '../diagnostics/index.ts'

function documentFor(html: string) {
  const $ = load(html)
  $('template').remove() // Audit only the live variant.
  return $
}

// URL resolution clamps excess parent segments at the origin root.
function escapesProject(raw: string) {
  let depth = 1 // Programme directory under the project root.
  for (const part of raw.split(/[?#]/)[0].replace(/%2e/gi, '.').split('/')) {
    if (part === '..') depth--
    else if (part && part !== '.') depth++
    if (depth < 0) return true
  }
  return raw.includes('\\')
}

function localTarget(root: string, path: string, fragment: string) {
  try {
    const base = realpathSync(root)
    const file = realpathSync(resolve(base, path.endsWith('/') ? path + 'index.html' : path))
    if (!file.startsWith(base + sep) || !statSync(file).isFile()) return false
    return !fragment || documentFor(readFileSync(file, 'utf8'))('[id]')
      .toArray().some(node => node.attribs.id === fragment)
  } catch {
    return false
  }
}

export function auditLinks(outputRoot: string, bundles: Bundle[], slug: Slug, url: URL, html: string): Diagnostic[] {
  const errors: Diagnostic[] = []
  const $ = documentFor(html)
  const bundle = bundles.find(b => b.programme.slug === slug)
  const offerings = bundle?.programme.offerings ?? []
  const single = (key: string) => url.searchParams.getAll(key).length === 1 ? url.searchParams.get(key) : null
  const intent = single('intent')
  const hierarchy = intent === 'apply' ? 'conversion' : intent === 'explore' ? 'exploration' : 'balanced'
  const selected = offerings.find(o => o.format === single('format'))
  const active = selected ?? (offerings.length === 1 ? offerings[0] : undefined)
  const prefix = url.pathname.replace(/[^/]+\/(?:index\.html)?$/, '')
  function fail(rule: string, element: string, reason: string, offering = active?.id ?? null) {
    errors.push({ stage: 'links', severity: 'error', rule, programme: slug, hierarchy, offering,
      entry: { intent: hierarchy === 'balanced' ? null : intent, format: selected?.format ?? null,
        section: $('[data-section]').toArray().find(n => n.attribs.id === url.hash.slice(1))?.attribs.id ?? null },
      field: null, viewport: null, state: null, element, reason })
  }
  if (!bundle) {
    fail('link.bundle', 'main', 'Missing programme bundle.')
    return errors
  }
  const { destinations, evidence, sources } = bundle
  if ($('base').length) fail('link.base', 'base', 'Use relative paths without a base override.')
  if (hierarchy === 'conversion' && active && !resolveApplication(active, destinations) && !$('a[data-primary]').length)
    fail('destination.unverified', '[data-primary]', 'Missing labelled study format fallback.')

  // A working fragment is not necessarily a citation. Nested claims own their own markers.
  $('[data-claim]').each((_, node) => {
    const owner = $(node)
    const claim = bundle.programme.claims.find(c => c.id === owner.attr('data-claim'))
    const markers = owner.find('a').add(owner.filter('a')).toArray()
      .filter(anchor => $(anchor).closest('[data-claim]')[0] === node)
    const targets = new Set(markers.map(anchor => anchor.attribs.href))
    if (!claim || claim.evidenceIds.some(key => !targets.has('#evidence-' + key)))
      fail('link.citation', '[data-claim]', 'Each claim must link to all its own supporting evidence.')
  })

  $('a, [href], [src], [srcset], [poster]').each((_, node) => {
    const el = $(node)
    const primary = el.is('[data-primary]')
    const related = !!el.closest('[data-slot=related-links]').length
    const selector = primary ? '[data-primary]' : related ? '[data-slot=related-links] a' : node.name
    const card = el.closest('[id^=offering-]').attr('id')
    const offering = card ? offerings.find(o => 'offering-' + o.format === card) : primary ? active : undefined
    const id = el.attr('data-destination')
    const label = (el.attr('aria-label') ?? el.text()).trim().replace(/\s+/g, ' ')
    const href = el.attr('href')
    const application = offering && resolveApplication(offering, destinations)
    function reject() {
      fail('destination.unverified', selector, 'Check action purpose, offering, verification and fallback label.', offering?.id)
    }
    const citation = el.closest('[id^=evidence-]').attr('id')?.slice(9)
    const claim = el.closest('[data-claim]').attr('data-claim')
    const direct = /bewerb|bewirb/i.test(label) && !citation
    const fallback = label === 'Zum Studienmodell' && !id
      && (href === '#study-formats' || (!!card && href === '#' + card))
    if (primary && hierarchy === 'conversion' && active
      && (application ? id !== application.id : !fallback)) return void reject()
    if (node.name === 'a' && !href) return void reject()
    const refs = [href, el.attr('src'), el.attr('poster')]
    if (el.attr('srcset')) refs.push(...el.attr('srcset')!.split(',').map(s => s.trim().split(/\s/)[0]))
    for (const raw of refs) {
      if (raw === undefined) continue
      const target = URL.parse(raw, url)
      if (!target || !raw.trim()) { reject(); continue }
      if (target.origin !== url.origin) {
        const record = evidence.find(e => e.id === citation)
        const source = sources.find(s => s.id === record?.sourceId && s.url === raw && record?.url === raw)
        const matches = destinations.filter(d => d.purpose !== 'related' && d.url === raw &&
          (id !== undefined ? d.id === id : d.purpose === 'source' && !!source))
        const d = matches[0]
        if (node.name !== 'a' || related || matches.length !== 1 || !verified(d)
          || (d.expectedProgramme && d.expectedProgramme !== slug)
          || (citation && d.purpose !== 'source')
          || (d.purpose === 'source' && (!source || source.programme !== slug || source.format !== d.expectedFormat))
          || (d.purpose === 'application' && (d !== application || !direct))
          || (d.purpose !== 'application' && direct)
          || (d.purpose === 'information' && /berat|brosch|infomaterial/i.test(label))
          || (d.purpose === 'information' && card && !application && label !== 'Zum Studienmodell')
          || (d.purpose === 'information' && offering && (offering.informationDestinationId !== id
            || d.expectedFormat !== offering.format || d.expectedProgramme !== slug))
          || (d.purpose === 'advice' && !/berat|kontakt/i.test(label))
          || (d.purpose === 'brochure' && !/brosch|info(material|paket)|studienführer/i.test(label))
          || (primary && d.purpose !== 'application')) reject()
        continue
      }
      if (id !== undefined || direct || (card && node.name === 'a' && !application
        && !claim && !target.hash.startsWith('#evidence-') && !fallback)) reject()
      let path, fragment
      try {
        path = decodeURIComponent(target.pathname.slice(prefix.length))
        fragment = decodeURIComponent(target.hash.slice(1))
      } catch {
        fail('link.invalid', selector, 'Invalid URL encoding.')
        continue
      }
      const same = target.pathname === url.pathname
      if (escapesProject(raw.trim()) || raw.trim().startsWith('/') || /^[a-z]+:/i.test(raw) || !target.pathname.startsWith(prefix)
        || (same ? !fragment || !$('[id]').toArray().some(n => n.attribs.id === fragment)
          : !localTarget(outputRoot, path, fragment)))
        fail('link.missing', selector, 'Check relative path, local file and fragment target.')
      if (fragment.startsWith('evidence-')) {
        const key = fragment.slice(9)
        const item = evidence.find(e => e.id === key)
        if (!same || !item || (claim && !bundle.programme.claims.some(c => c.id === claim && c.evidenceIds.includes(key)))
          || !$('[id]').filter((_, n) => n.attribs.id === fragment).find('a').toArray().some(n => n.attribs.href === item.url))
          fail('link.citation', selector, 'Citation must reach its supporting evidence and public source.')
        continue
      }
      if (!related && (same || node.name !== 'a')) continue
      const other = bundles.find(b => path === b.programme.slug + '/')
      const formats = other?.programme.offerings.map(o => o.format) ?? []
      const format = selected && formats.includes(selected.format) ? selected.format : null
      const record = destinations.find(d => d.purpose === 'related' && d.programme === other?.programme.slug)
      if (!other || !record || record.purpose !== 'related'
        || !bundle.programme.related?.some(r => r.destinationId === record.id))
        fail('link.related', selector, 'Missing approved related programme.')
      else if (raw !== '../' + path + '?intent=explore' + (format ? '&format=' + format : '')
        || (format && !record.formats.includes(format)))
        fail('link.unsupported-format', selector, 'Check exploration context and supported format for ' + other.programme.slug + '.')
    }
  })
  return errors
}
