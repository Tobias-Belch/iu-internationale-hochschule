import { AxeBuilder } from '@axe-core/playwright';
import { load } from 'cheerio';
import { chromium } from 'playwright';
import { expect, test } from 'vitest';
import { renderFixture } from './render.ts';

test('places the critical styles and trusted slots in document order', async () => {
  const title = 'Studium & Beruf <Beispiel>';
  const html = await renderFixture('src/layouts/Programme.astro', { title }, {
    head: '<meta name="description" content="Test"><style>.custom { background: white; padding: 2px }</style>',
    default: '<h1><span>Studium</span></h1><section>Inhalt</section><section>Mehr</section><section class="custom">Ende</section>',
    end: '<script type="application/json">{}</script>',
  });
  const $ = load(html);
  expect($('html').attr('lang')).toBe('de');
  expect($('title').text()).toBe(title);
  expect($('head style').text()).toContain(':focus-visible');
  expect($('head style + meta').attr('name')).toBe('description');
  expect($('main')).toHaveLength(1);
  expect($('body > a:first-child + main#programme > h1').text()).toBe('Studium');
  expect($('main + script:last-child')).toHaveLength(1);
  expect($('link, base, [src], button, .switcher')).toHaveLength(0);

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.setContent(html);
    expect(await page.locator('h1 span').evaluate(element =>
      getComputedStyle(element).textTransform)).toBe('none');
    const second = page.locator('section').nth(1);
    expect(await second.evaluate(element => getComputedStyle(element).backgroundColor)).toBe('rgb(243, 243, 245)');
    expect(await page.locator('.custom').evaluate(element => {
      const style = getComputedStyle(element);
      return [style.backgroundColor, style.padding];
    })).toEqual(['rgb(255, 255, 255)', '2px']);
  } finally {
    await browser.close();
  }
}, 30000);

test('rejects paths outside the repository and malformed slot names', async () => {
  await expect(renderFixture('../example.astro', {})).rejects.toThrow('repository-relative');
  await expect(renderFixture('tests/layout/Sample.astro', {}, { '"': '' })).rejects.toThrow('slot name');
});

test('keeps focus and reading order across widths with long content and local images', async () => {
  const heading = 'Wirtschaftspsychologie'.repeat(3);
  const html = await renderFixture('tests/layout/Sample.astro', { heading }, {
    default: `<a href="../weiter/">Weitere Informationen</a>
      <div class="skip grid jobs wrap" data-independent><article>Vorschau</article></div>`,
    cards: ['wide', 'tall'].map(shape =>
      `<article><h2>Beispiel</h2><img src="../${shape}.svg" alt=""></article>`).join(''),
  });
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const unexpected: string[] = [];
    await context.route('**/*', route => {
      const url = route.request().url();
      const base = 'https://example.invalid/projekt/';
      if (url === base + 'test/') return route.fulfill({ contentType: 'text/html', body: html });
      if ([base + 'wide.svg', base + 'tall.svg'].includes(url)) {
        const [width, height] = url.endsWith('wide.svg') ? [960, 240] : [240, 480];
        return route.fulfill({ contentType: 'image/svg+xml',
          body: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"/>` });
      }
      unexpected.push(url);
      return route.abort();
    });
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('https://example.invalid/projekt/test/');
      expect(await page.locator('h1').textContent()).toBe(heading);
      // Raw slot markup has no Astro scope. Names reused by another owner must stay inert.
      expect(await page.locator('[data-independent]').evaluate(element => {
        const style = getComputedStyle(element);
        const article = getComputedStyle(element.querySelector('article')!);
        return [style.position, style.display, style.transform, style.marginLeft,
          article.paddingTop, article.borderTopWidth];
      })).toEqual(['static', 'block', 'none', '0px', '0px', '0px']);
      const gutter = await page.locator('section').evaluate(element =>
        parseFloat(getComputedStyle(element).paddingInlineStart));
      // Chromium rounds fractional CSS pixels to layout units.
      expect(gutter).toBeCloseTo(Math.max(width * .05, (width - 1120) / 2), 1);
      expect(await page.locator('section > .grid:last-child').evaluate(element =>
        getComputedStyle(element).gridTemplateColumns.split(' ').length)).toBe(width > 850 ? 2 : 1);
      expect(await page.locator('img').count()).toBe(2);
      expect(await page.locator('img').evaluateAll(images => images.every(image =>
        image instanceof HTMLImageElement && image.naturalWidth && Math.abs(image.width / image.height - image.naturalWidth / image.naturalHeight) < .1))).toBe(true);
      const audit = async () => {
        const result = await new AxeBuilder({ page }).withTags([
          'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa',
        ]).analyze();
        expect(result.violations).toEqual([]);
        if (result.incomplete.length) console.warn(width, result.incomplete.map(item => item.id));
      };
      await audit();
      await page.keyboard.press('Tab');
      expect(await page.locator(':focus-visible').textContent()).toBe('Zum Hauptinhalt');
      expect((await page.locator(':focus').boundingBox())?.y).toBeGreaterThan(0);
      await audit();
      await page.keyboard.press('Enter');
      await page.waitForSelector('main:focus');
      await audit();
      await page.keyboard.press('Tab');
      expect(await page.locator(':focus').getAttribute('href')).toBe('../weiter/');
      await audit();
      for (const size of ['112.5%', '225%']) {
        await page.evaluate(value => { document.documentElement.style.fontSize = value; }, size);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
    }
    expect(unexpected).toEqual([]);
  } finally {
    await browser.close();
  }
}, 120000);
