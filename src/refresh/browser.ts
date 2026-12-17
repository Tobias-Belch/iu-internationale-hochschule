import type { Browser } from 'playwright'
import type { Verification } from '../data/schema.ts'

/** Inspect the exact GET result without running third-party code or making further requests. */
export async function inspect(browser: Browser, html: string, url: URL, source: boolean) {
  const page = await browser.newPage({ javaScriptEnabled: false, serviceWorkers: 'block' })
  try {
    await page.route('**/*', route => route.abort())
    await page.setContent(html, { timeout: 10000 })
    return await page.evaluate(({ anchor, source }) => {
      const target = document.getElementById(anchor) ??
        Array.from(document.querySelectorAll('a[name]')).find(link => link.getAttribute('name') === anchor)
      const fragment = !anchor ? 'none' : target ? 'present' : 'missing'
      const visible = (el: Element) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      const heading = Array.from(document.querySelectorAll('h1')).filter(visible)
      const title = heading.length === 1 ? heading[0].innerText.trim() : ''
      const section = target?.closest('section,form') ?? target
      const label = section instanceof HTMLElement && visible(section)
        ? section.innerText.trim().split('\n')[0] : title
      const applications = Array.from(document.forms).filter(form =>
        visible(form) && form.getClientRects().length > 0 && /^(online[- ]?)?(bewerbung|anmeldung|application)\b/i.test(
          form.querySelector('legend,h1,h2')?.textContent?.trim() || title))
      const form = applications.length === 1 ? applications[0] : null
      let observedPurpose: Verification['observedPurpose'] = 'other'
      if (/^(infomaterial|broschüre|brochure)\b/i.test(label)) observedPurpose = 'brochure'
      else if (/^(studienberatung|beratung|advice)\b/i.test(label)) observedPurpose = 'advice'
      else if (form) observedPurpose = 'application'
      else if (source && title && !/error|not found|fehler|nicht gefunden|login/i.test(title)) observedPurpose = 'source'
      else if (/^(bachelor|studiengang|studienmodell|fernstudium|duales studium)\b/i.test(title)) observedPurpose = 'information'

      function selection(names: string[]) {
        if (!form) return ''
        // Count associated controls, including hidden duplicates, without reading unrelated values.
        const choices = Array.from(form.elements).filter(el =>
          names.includes(el.getAttribute('name')?.toLowerCase() ?? '') &&
          !el.matches(':disabled, input[type=radio]:not(:checked), input[type=checkbox]:not(:checked)'))
        if (choices.length !== 1) return ''
        const field = choices[0]
        if (!visible(field) || !field.getClientRects().length || field.closest('datalist')) return ''
        if (field instanceof HTMLSelectElement) {
          const selected = field.selectedOptions
          if (field.multiple || selected.length !== 1 || selected[0].matches(':disabled')) return ''
        } else if (!(field instanceof HTMLInputElement && field.type === 'radio' && field.checked)) {
          return ''
        }
        return field.value.toLowerCase()
      }
      const programme = selection(['programme', 'program', 'studiengang'])
      const format = selection(['format', 'studienmodell'])
      const observedProgramme = ['bwl', 'psychologie', 'wirtschaftspsychologie',
        'gesundheitsmanagement', 'soziale-arbeit'].find(value => value === programme) ?? null
      const observedFormat = format === 'dual' || format === 'duales studium' ? 'dual'
        : format === 'virtual' || format === 'fernstudium' ? 'virtual' : null
      return { fragment, observedPurpose, observedProgramme, observedFormat } as const
    }, { anchor: decodeURIComponent(url.hash.slice(1)), source })
  } finally {
    await page.close()
  }
}
