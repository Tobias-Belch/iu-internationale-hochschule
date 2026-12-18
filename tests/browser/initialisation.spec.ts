import { expect, test } from '@playwright/test'
import { load } from 'cheerio'
import { renderFixture } from '../layout/render.ts'
import { expectedEntries } from '../fixtures/index.ts'
import { AxeBuilder } from '@axe-core/playwright'

const url = 'https://example.invalid/projekt/bwl/?intent=apply&format=dual#curriculum'
const sections = expectedEntries.find(e => e.slug === 'bwl' && !e.query)!.sections
const selected = expectedEntries.find(e => e.slug === 'bwl' && e.query === '?intent=apply&format=dual')!.sections
const key = 'conversion-dual'
const slots = ['intro', 'benefit', 'primary', 'cards', 'related-links']
let html: string

test.beforeAll(async () => {
  test.setTimeout(180000)
  const rules = {
    formats: ['dual', 'virtual'], sections: [...sections, 'brochure', 'sources'],
    variants: { [key]: { sections: selected, defaults: { programme: 'bwl', format: 'dual' } } },
  }
  async function scripts(phase: string) {
    const shell = load(await renderFixture('src/components/EntryScripts.astro', { phase, rules }))
    return shell('main').html()!
  }
  const nav = '<nav><div>' + sections.slice(1).map(id => `<a href="#${id}">${id}</a>`).join('') + '</div></nav>'
  const contents: Record<string, string> = {
    hero: '<h1>Studium</h1><p data-warning>Hinweis</p>' + slots.slice(0, 3).map(slot =>
      `<div data-slot="${slot}">Neutral</div>`).join(''),
    'study-formats': '<div data-slot="cards">Neutral</div>',
    related: '<div data-slot="related-links">Neutral</div>',
    curriculum: `<fieldset id="brochure"><legend>Broschüre</legend>
      <label>Studiengang<input id="brochure-programme" data-programme="bwl" value="BWL"></label>
      <label>Modell<select id="brochure-format" data-format>
      <option value="">Bitte wählen</option><option>dual</option><option>virtual</option></select></label></fieldset>`,
  }
  const body = sections.map(id =>
    `<section id="${id}" data-section="${id}" style="min-height:400px">${contents[id] ?? id}</section>`
      + (id === 'hero' ? nav : '')).join('')
  const templates = slots.map(slot =>
    `<template data-slot="${slot}" data-variant="${key}"><a href="#evidence-a">${slot}</a></template>`).join('')
  html = await renderFixture('src/layouts/Programme.astro', { title: 'Studium' }, {
    head: await scripts('head'),
    default: body + '<section id="sources"><p id="evidence-a">Quelle</p></section>' + templates,
    end: '<script>window.original=document.querySelector("main")</script>' + await scripts('end'),
  })
})

test('applies all fragments, defaults and native focus in final order', async ({ page }) => {
  const requests: string[] = []
  page.on('request', request => requests.push(request.url()))
  await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: html }))
  await page.goto(url)
  expect(await page.locator('[data-section]').evaluateAll(nodes => nodes.map(n => n.id))).toEqual(selected)
  await expect(page.locator('nav a')).toHaveText(selected.slice(1))
  await expect(page.locator('[data-slot]:not(template) a')).toHaveText(slots)
  await expect(page.locator('[data-warning]')).toBeVisible()
  await expect(page.locator('#evidence-a')).toHaveCount(1)
  await expect(page.locator('select')).toHaveValue('dual')
  await expect(page.locator('#curriculum')).toBeInViewport()
  await page.keyboard.press('Tab')
  await expect(page.locator('#brochure-programme')).toBeFocused()
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0])
  expect(requests).toEqual([url.split('#')[0]])
  expect((await new AxeBuilder({ page }).withTags([
    'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa',
  ]).analyze()).violations).toEqual([])
})

for (const fault of ['missing', 'ambiguous', 'duplicate', 'head collision', 'section', 'exception', 'late', 'timer', 'disabled']) {
  test.describe(fault, () => {
    test.use({ javaScriptEnabled: fault !== 'disabled' })
    test('retains the original balanced page', async ({ page }) => {
      let body = html
      if (fault === 'missing') body = body.replace('data-slot="cards" data-variant', 'data-slot="x" data-variant')
      if (fault === 'ambiguous') body = body.replace('</main>', '<template data-slot="cards" data-variant="conversion-dual">X</template></main>')
      if (fault === 'section') body = body.replace('data-section="overview"', 'data-section="other"')
      if (fault === 'duplicate') body = body.replace('>primary</a>', ' id="sources">primary</a>')
      if (fault === 'head collision') body = body.replace('>primary</a>', ' id="entry-rules">primary</a>')
      if (fault === 'exception') body = body.replace('</main>', '<script>throw Error("forced")</script></main>')
      if (fault === 'late') body = body.replace('window.original=', `
        const clone = Node.prototype.cloneNode
        Node.prototype.cloneNode = function(deep) {
          const until = performance.now() + 510
          while (performance.now() < until) {}
          Node.prototype.cloneNode = clone
          return clone.call(this, deep)
        }
        window.original=`)
      if (fault === 'timer') body = body.replace('</main>', '<script src="/delay"></script></main>')
      await page.route('**/*', async route => {
        if (route.request().url().endsWith('/delay')) {
          await new Promise(resolve => setTimeout(resolve, 600))
          return route.fulfill({ contentType: 'application/javascript', body: '' })
        }
        return route.fulfill({ contentType: 'text/html', body })
      })
      await page.goto(url)
      await expect(page.locator('[data-slot="intro"]:not(template)')).toHaveText('Neutral')
      await expect(page.locator('[data-warning]')).toBeVisible()
      await expect(page.locator('nav a')).toHaveText(sections.slice(1))
      await expect(page.locator('select')).toHaveValue('')
      await expect(page.locator('#entry-rules')).toHaveCount(1)
      if (fault !== 'disabled') expect(await page.evaluate('window.original === document.querySelector("main")')).toBe(true)
    })
  })
}
