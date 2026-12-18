import { load } from 'cheerio'

export const personalSection = /testimonial|erfahrungsbericht|stimmen|das sagen|absolventenporträt|interview|kontakt|ansprechpartner|professor|dozent|team\b|student stor|bewertungen|reviews?/i

export function sanitise(html: string) {
  const $ = load(html)
  $('[data-public-question]').removeAttr('data-public-question')
  $('script,style,noscript,template,svg,math').remove()
  // IU serves collapsed answers in a region labelled by the adjacent question.
  $('[data-slot=accordion-item] > [role=region][aria-labelledby]').each((_, panel) => {
    const region = $(panel)
    const label = region.attr('aria-labelledby')
    if (!label) return
    const question = region.parent().find('button[id]').filter((_, button) => button.attribs.id === label)
    if (question.length !== 1 || !question.text().includes('?')) return
    region.removeAttr('hidden aria-hidden')
    question.attr('data-public-question', '')
  })
  const headings = 'h1,h2,h3,h4,h5,h6'
  const passages = 'p,li,tr,a,button,' + headings
  $('button:not([data-public-question]),object,embed,iframe,canvas,video,audio,form,input,textarea,select,address,blockquote,q,cite,nav,footer,aside,dialog,[hidden],[aria-hidden=true],[role=navigation],[role=banner],[role=contentinfo],body > header').each((_, node) => {
    const item = $(node)
    if (item.text().trim()) item.parents(passages).remove()
    item.remove()
  })
  $('*').each((_, node) => {
    if (!('attribs' in node)) return
    const labels = Object.entries(node.attribs)
      .filter(([key]) => /^(class|id|itemprop|itemtype|aria-label|data-.*)$/.test(key))
      .map(([key, value]) => key + ' ' + value).join(' ')
    if (personalSection.test(labels) || /person|author|vcard|h-card|signature|student-name|avatar|speaker|profile|byline|quote|student-story|breadcrumb|global-nav|navbar|menu\b/i.test(labels)) {
      const item = $(node)
      item.parents(passages).remove()
      if (item.is(headings)) item.text('testimonial')
      else item.remove()
    }
  })
  return $
}

// Drop whole passages to avoid silently changing the meaning of quotations.
export function privateText(text: string) {
  if (text === 'Duales Studium' || text === 'Fernstudium' || text === 'Weitere Informationen') return false
  return /@|(?:\d[\s()+./-]*){7}|[<>]|\b(?:Prof|Dr|Herr|Frau|Autor|Kontakt|Name|Telefon|E-Mail|ich|mein(?:e|en|em|er)?)\b|[„“”]|(?:straße|weg)\s+\d/iu.test(text)
    || /(?:^(?!(?:Ein|Eine|Dein|Deine|Das|Der|Die|Bachelor|Master)\s)|\b(?:von|mit|by|laut|sagt|bin|heiß[eßt]|berichtet)\s+|[:,–—-]\s*)(?:\p{Lu}\p{Ll}+\s+){1,2}\p{Lu}(?:\p{Ll}+|\.)(?:$|[.,–—:])/u.test(text)
    || /\b(?:von|by|laut|sagt|bin|heiße|heißt|berichtet)\s+\p{Lu}\p{Ll}+\s+\p{Lu}\p{Ll}+\b/u.test(text)
}
