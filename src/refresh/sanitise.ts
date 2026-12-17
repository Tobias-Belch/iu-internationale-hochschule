import { load } from 'cheerio'

export const personalSection = /testimonial|erfahrungsbericht|stimmen|das sagen|absolventenporträt|interview|kontakt|ansprechpartner|professor|dozent|team\b|student stor|bewertungen|reviews?/i

export function sanitise(html: string) {
  const $ = load(html)
  $('script,style,noscript,template,object,embed,iframe,canvas,svg,math,video,audio,form,input,textarea,button,select,address,blockquote,q,cite,nav,footer,aside,dialog,[hidden],[aria-hidden=true],[role=navigation],[role=banner],[role=contentinfo],body > header').remove()
  $('*').each((_, node) => {
    if (!('attribs' in node)) return
    const labels = Object.entries(node.attribs)
      .filter(([key]) => /^(class|id|itemprop|itemtype|aria-label|data-.*)$/.test(key))
      .map(([key, value]) => key + ' ' + value).join(' ')
    if (personalSection.test(labels) || /person|author|vcard|h-card|signature|student-name|avatar|speaker|profile|byline|quote|student-story|breadcrumb|global-nav|navbar|menu\b/i.test(labels)) {
      $(node).remove()
    }
  })
  return $
}

// Drop whole passages to avoid silently changing the meaning of quotations.
export function privateText(text: string) {
  return /@|(?:\d[\s()+./-]*){7}|[<>]|\b(?:Prof|Dr|Herr|Frau|Autor|Kontakt|Name|Telefon|E-Mail|ich|mein(?:e|en|em|er)?)\b|[„“”]|(?:straße|weg)\s+\d/iu.test(text)
    || /(?:^(?!(?:Ein|Eine|Dein|Deine|Das|Der|Die|Bachelor|Master)\s)|\b(?:von|mit|by|laut|sagt|bin|heiß[eßt]|berichtet)\s+|[:,–—-]\s*)(?:\p{Lu}\p{Ll}+\s+){1,2}\p{Lu}(?:\p{Ll}+|\.)(?:$|[.,–—:])/u.test(text)
    || /\b(?:von|by|laut|sagt|bin|heiße|heißt|berichtet)\s+\p{Lu}\p{Ll}+\s+\p{Lu}\p{Ll}+\b/u.test(text)
}
