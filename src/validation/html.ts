import axe from 'axe-core'
import { load } from 'cheerio'
import { HtmlValidate, type ConfigData } from 'html-validate'
import config from '../../.htmlvalidate.json' with { type: 'json' }
import type { Bundle } from '../data/schema.ts'
import type { Diagnostic } from '../diagnostics/index.ts'
import { failure, type Variant } from './matrix.ts'

const validator = new HtmlValidate(config as ConfigData)
// The pinned axe version exposes these standards tables at runtime only.
type Attribute = { type?: string, values?: string[], allowEmpty?: boolean }
const aria = axe.commons.aria as typeof axe.commons.aria & {
  allowedAttr(role: string): string[]
  isValidRole(role: string): boolean
  lookupTable: { attributes: Record<string, Attribute> }
}

function validAttribute(name: string, value: string, ids: Set<string>) {
  const spec = aria.lookupTable.attributes[name]
  if (!spec) return false
  if (!value) return !!spec.allowEmpty
  switch (spec.type) {
    case 'idref': return ids.has(value)
    case 'idrefs': return value.split(/\s+/).every(id => ids.has(id))
    case 'boolean': return /^(true|false)$/i.test(value)
    case 'int': return /^-?\d+$/.test(value)
    case 'decimal': return Number.isFinite(Number(value))
    case 'nmtoken': return spec.values?.includes(value.toLowerCase())
    case 'nmtokens': return value.split(/\s+/).every(token => spec.values?.includes(token))
    default: return true
  }
}

const normalise = (text: string) => text.replace(/\s+/g, ' ').trim()

export function checkHtml(html: string, variant: Variant, bundle: Bundle): Diagnostic[] {
  const errors: Diagnostic[] = []
  const { programme: p } = bundle
  function fail(rule: string, element: string, reason: string) {
    errors.push(failure('html', rule, reason, variant.slug, variant, element))
  }
  function validate(source: string) {
    for (const result of validator.validateStringSync(source).results) {
      for (const message of result.messages) {
        // Validator messages and selectors can contain private values.
        fail(message.ruleId, 'line ' + message.line + ':' + message.column, 'Correct the indicated HTML-validate violation.')
      }
    }
  }
  validate(html)
  const $ = load(html)
  const key = variant.hierarchy + '-' + (variant.format ?? 'none')
  const templates = $('template[data-variant]').remove()
  $('template').remove()
  if (key !== 'balanced-none') {
    for (const slot of ['intro', 'benefit', 'primary', 'cards', ...($('[data-slot=related-links]').length ? ['related-links'] : [])]) {
      const selector = '[data-slot=' + slot + ']'
      const fragment = templates.filter(selector).filter((_, el) => $(el).attr('data-variant') === key)
      if (fragment.length !== 1 || $(selector).length !== 1) {
        fail('fragment', selector, 'Require one target and one matching alternative.')
      } else $(selector).html(fragment.html() ?? '')
    }
    validate($.html())
  }

  if (!/<html\b/i.test(html) || !/^de(-|$)/i.test($('html').attr('lang') ?? '')) {
    fail('language', 'html', 'Set the document language to German.')
  }
  const hidden = '[hidden],[inert],[aria-hidden=true i],script,style'
  if ($('main,[role=main]').length !== 1 || $('main#programme').length !== 1 || $('main').closest(hidden).length) {
    fail('main', 'main', 'Provide one exposed programme main landmark.')
  }
  let level = 0
  if ($('h1').length !== 1) fail('heading', 'h1', 'Provide one page heading.')
  $('h1,h2,h3,h4,h5,h6').each((_, el) => {
    const next = Number(el.name[1])
    if (next > level + 1) fail('heading', el.name, 'Do not skip heading levels.')
    level = next
  })
  const ids = new Set($('[id]').toArray().map(el => el.attribs.id))
  $('*').each((_, el) => {
    if (!('attribs' in el)) return
    const role = el.attribs.role?.trim().split(/\s+/)[0] ??
      ($(el).is('a[href]') ? 'link' : $(el).is('button,main') ? el.name : null)
    for (const [name, raw] of Object.entries(el.attribs)) {
      if (name === 'role' && !raw.trim().split(/\s+/).every(role => aria.isValidRole(role))) {
        fail('role', el.name, 'Use a valid concrete ARIA role.')
      }
      if (name.startsWith('aria-') && (!validAttribute(name, raw.trim(), ids) ||
          (role && aria.isValidRole(role) && !aria.allowedAttr(role).includes(name)))) {
        fail('aria', el.name, 'Check ARIA property names, values and references.')
      }
    }
  })
  $('input:not([type=hidden]),select,textarea,button,a[href]').each((_, el) => {
    const node = $(el)
    const refs = (el.attribs['aria-labelledby'] ?? '').split(/\s+/)
    const labelled = $('[id]').filter((_, item) => refs.includes(item.attribs.id)).text()
    const label = $('label').filter((_, item) => !!el.attribs.id && item.attribs.for === el.attribs.id)
    const content = node.is('button,a') ? node.clone().find(hidden).remove().end().text() + (node.find('img').attr('alt') ?? '') : ''
    const value = node.is('input[type=submit],input[type=button],input[type=reset]') ? node.val() : ''
    if (![labelled, node.attr('aria-label'), label.text(), node.closest('label').text(), content, value, node.is('input[type=image]') && node.attr('alt')]
      .some(text => typeof text === 'string' && text.trim())) {
      fail('name', el.name, 'Supply an accessible name.')
    }
  })

  const primary = $('[data-primary]')
  if (primary.length !== 1 || !primary.is('a[href]') || !primary.closest('#hero').length || primary.closest(hidden).length) {
    fail('primary', '[data-primary]', 'Provide exactly one visible primary hero link.')
  }
  if (variant.slug !== p.slug || (variant.format && !p.offerings.some(o => o.format === variant.format))) {
    fail('variant', 'main', 'Select a supported programme and format.')
  }
  const page = new URL(variant.path, 'https://example.invalid/')
  const brochureLinks = new Set<object>()
  $('a[href]').each((_, el) => {
    let url: URL
    try { url = new URL(el.attribs.href, page) }
    catch { return fail('link', 'a', 'Repair malformed link.') }
    if (url.origin === page.origin && url.pathname.replace(/index\.html$/, '') === page.pathname &&
        url.hash === '#brochure') brochureLinks.add(el)
    if (url.protocol === 'javascript:' || !el.attribs.href.trim()) fail('link', 'a', 'Supply a usable destination.')
    const slug = url.pathname.replace(/\/index\.html$/, '/').split('/').filter(Boolean).at(-1)
    const target = bundle.destinations.find(d => d.purpose === 'related' && d.programme === slug)
    const formats = slug === p.slug ? p.offerings.map(o => o.format)
      : target?.purpose === 'related' ? target.formats : []
    const requested = url.searchParams.getAll('format')
    const intent = url.searchParams.getAll('intent')
    if (requested.length > 1 || requested.some(f => !formats.some(format => format === f)) ||
        intent.length > 1 || intent.some(i => !['apply', 'explore'].includes(i))) {
      fail('unsupported-link', 'a', 'Remove unsupported or repeated entry parameters.')
    }
  })

  const claims = $('[data-claim]').filter((_, el) => !$(el).closest(hidden).length)
  const exposed = new Map(claims.toArray().map(el => {
    const copy = $(el).clone()
    copy.find(hidden).remove()
    return [el, normalise(copy.text())] as const
  }))
  const required = [p.name, p.degree, ...p.overview, ...p.careers, ...p.curriculum, ...p.admission, ...p.contact,
    variant.hierarchy === 'conversion' ? p.applyIntro ?? p.intro :
      variant.hierarchy === 'exploration' ? p.exploreIntro ?? p.intro : p.intro,
    ...p.offerings.flatMap(o => [o.duration, o.tuition, o.availability, ...o.admissionAdditions])]
  for (const statement of required) {
    for (const id of statement.claimIds) {
      if (!claims.toArray().some(el => el.attribs['data-claim'] === id && exposed.get(el)?.includes(normalise(statement.text)))) {
        fail('statement', '[data-claim="' + id + '"]', 'Include the reviewed statement with its claim.')
      }
    }
  }
  claims.each((_, el) => {
    const claim = p.claims.find(c => c.id === el.attribs['data-claim'])
    if (!claim?.evidenceIds.length) return fail('claim', '[data-claim]', 'Reference a supported claim.')
    for (const id of claim.evidenceIds) {
      const evidence = bundle.evidence.find(e => e.id === id)
      const marker = $(el).find('a[href="#evidence-' + id + '"]')
      const target = $('#evidence-' + id)
      const links = target.find('a').add(target.filter('a'))
      if (!evidence || !marker.length || marker.closest(hidden).length || target.length !== 1 || target.closest(hidden).length ||
          !links.toArray().some(a => a.attribs.href === evidence.url)) {
        fail('marker', '[data-claim="' + claim.id + '"]', 'Link each occurrence to the precise public evidence.')
      }
    }
  })
  if (p.slug === 'psychologie' || p.warning) {
    const warning = p.warning
    const order = $('body *').toArray()
    const first = order.findIndex(el =>
      brochureLinks.has(el) || $(el).is('[data-primary],[data-destination],#brochure'))
    if (!warning || !warning.claimIds.every(id => claims.toArray().some(el =>
      el.attribs['data-claim'] === id && $(el).closest('#hero').length && !$(el).closest('[data-slot]').length &&
      exposed.get(el)?.includes(normalise(warning.text)) && order.indexOf(el) < first))) {
      fail('warning', '#hero', 'Keep the reviewed restriction before all application and brochure actions.')
    }
  }
  return errors
}
