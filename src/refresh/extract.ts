import type { Snapshot } from '../data/schema.ts'
import { personalSection, privateText, sanitise } from './sanitise.ts'

type Passage = Snapshot['passages'][number]

function publicLink(raw: string | undefined, base: string) {
  if (!raw || raw.startsWith('#') || !URL.canParse(raw, base)) return
  const url = new URL(raw, base)
  if (url.origin !== 'https://www.iu.de' || url.username || url.password
    || !/^\/bachelor\/[a-z/-]*$/.test(url.pathname)) return
  return url.origin + url.pathname
}

export function extract(html: string, url: string) {
  const $ = sanitise(html)
  const main = $('main,[role=main]').first()
  const root = main.length ? main : $('article').first()
  const passages: Passage[] = []
  let excludedLevel = 0
  root.find('h1,h2,h3,h4,h5,h6,p,li,tr,a,button').each((index, node) => {
    const item = $(node)
    const tag = node.name
    const text = item.text().replace(/\s+/gu, ' ').trim()
    const heading = tag.startsWith('h')
    if (heading) {
      const level = Number(tag[1])
      if (excludedLevel && level <= excludedLevel) excludedLevel = 0
      if (!excludedLevel && personalSection.test(text)) excludedLevel = level
    }
    const question = tag === 'button'
    const screened = question && text.endsWith('?') ? text.replace(/\bich\b/gi, '') : text
    if (!text || excludedLevel || privateText(screened)) return
    if (tag === 'p' && item.parents('li,tr').length) return
    const location = root[0].name + '/passage[' + (index + 1) + ']/' + tag
    if (tag === 'a') {
      const href = publicLink(item.attr('href'), url)
      if (href && !privateText(item.closest('p,li,tr').text())) passages.push({ location, text, kind: 'link', href })
      return
    }
    if (tag === 'tr') {
      const cells = item.children('td,th').toArray().map(cell => $(cell).text().replace(/\s+/gu, ' ').trim())
      if (cells.some(Boolean)) passages.push({ location, kind: 'table', text: cells.join(' | ') })
      return
    }
    const kind = heading || question ? 'heading' : tag === 'li' ? 'list' : 'paragraph'
    passages.push({ location, kind, text })
  })
  return passages
}
