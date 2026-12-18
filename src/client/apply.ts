import type { EntryDocument, PageRules } from './initialise.ts'

function unique<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const matches = root.querySelectorAll<T>(selector)
  if (matches.length !== 1) throw new Error('Missing or ambiguous target')
  return matches[0]
}

function prepare(original: HTMLElement, main: HTMLElement, rules: PageRules, key: string) {
  const document = original.ownerDocument
  const { sections, defaults } = rules.variants[key]
  const ordered = [...main.querySelectorAll<HTMLElement>(':scope > [data-section]')]
  const nav = unique(main, ':scope > nav')
  const sources = unique(main, ':scope > #sources')
  const links = [...nav.querySelectorAll('a')]
  if (sections[0] !== 'hero' || new Set(sections).size !== sections.length
    || sections.length !== ordered.length || links.length !== sections.length - 1
    || sections.some(id => !rules.sections.includes(id))) {
    throw new Error('Incomplete order')
  }

  const row = links[0].parentElement!
  for (const id of sections) {
    const section = ordered.find(node => node.id === id && node.dataset.section === id)
    if (!section) throw new Error('Missing section')
    sources.before(section)
    if (id === 'hero') sources.before(nav)
    else {
      const link = links.find(node => node.getAttribute('href') === '#' + id)
      if (!link || link.parentElement !== row) throw new Error('Missing section link')
      row.append(link)
    }
  }

  const slots = ['intro', 'benefit', 'primary', 'cards']
  if (sections.includes('related')) slots.push('related-links')
  for (const slot of slots) {
    const target = unique(main, `[data-slot="${slot}"]:not(template)`)
    const template = unique<HTMLTemplateElement>(document, `template[data-slot="${slot}"][data-variant="${key}"]`)
    if (target.querySelector('[data-warning], [data-slot], [id^="evidence-"]')
      || (slot !== 'benefit' && !template.content.textContent?.trim())) {
      throw new Error('Invalid fragment')
    }
    target.replaceChildren(template.content.cloneNode(true))
  }

  const brochure = unique(main, '#curriculum #brochure')
  const programme = unique(brochure, 'input#brochure-programme[data-programme]')
  if (programme.dataset.programme !== defaults.programme) throw new Error('Wrong programme')
  if (rules.formats.length > 1) {
    const select = unique<HTMLSelectElement>(brochure, 'select#brochure-format[data-format]')
    const format = defaults.format ?? ''
    for (const option of select.options) option.defaultSelected = option.value === format
    select.value = format
    if (select.selectedIndex < 0) throw new Error('Missing format')
  }

  const ids = new Set([main.id])
  for (const node of main.querySelectorAll('[id]')) {
    if (ids.has(node.id)) throw new Error('Duplicate ID')
    ids.add(node.id)
  }
  if (rules.sections.some(id => !ids.has(id))) throw new Error('Missing fragment target')
  for (const anchor of main.querySelectorAll('a[href^="#evidence-"]')) {
    if (!ids.has(anchor.getAttribute('href')!.slice(1))) throw new Error('Missing evidence')
  }

  // Only the original main will leave the document during the swap.
  for (const node of document.querySelectorAll('[id]')) {
    if (original.contains(node)) continue
    if (ids.has(node.id)) throw new Error('Duplicate ID')
    ids.add(node.id)
  }
}

export function apply(document: EntryDocument): boolean {
  const entry = document.programmeEntry
  if (!entry) return false
  try {
    if (entry.expired()) return false
    const original = unique(document, 'main#programme')
    const copy = original.cloneNode(true) as HTMLElement
    prepare(original, copy, entry.rules, entry.key)
    if (document.programmeEntry !== entry || entry.expired()) return false
    original.replaceWith(copy)
    return true
  } catch {
    return false
  } finally {
    entry.reveal()
  }
}
