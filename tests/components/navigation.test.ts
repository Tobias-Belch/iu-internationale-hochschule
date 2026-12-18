import { load } from 'cheerio';
import { chromium } from 'playwright';
import { expect, test } from 'vitest';
import { references } from '../../src/client/navigation.ts';
import { makeBundle } from '../fixtures/index.ts';
import { renderFixture } from '../layout/render.ts';

test('keeps stable references across variants without exposing audit details', async () => {
  const { programme, evidence, sources } = makeBundle('bwl');
  const claims = programme.claims.slice(0, 2);
  claims[0].evidenceIds.push(...claims[1].evidenceIds);
  const citations = { claims, evidence, sources };
  const statement = { text: 'Beispiel <Test>', claimIds: claims.map(item => item.id) };
  const claim = load(await renderFixture('src/components/Claim.astro', { statement, citations }));
  const html = await renderFixture('src/components/Sources.astro', {
    citations: { claims: [...claims].reverse(), evidence: [...evidence].reverse(), sources },
  });
  const list = load(html);
  expect(list('#sources li')).toHaveLength(2);
  expect(html).not.toContain('snapshotPath');
  expect(html).not.toContain(evidence[0].excerpt);
  expect(claim('main').text()).toContain(statement.text);
  expect(claim('main a')).toHaveLength(3);
  claim('main a').each((_, link) => {
    const target = claim(link).attr('href')!;
    const record = evidence.find(item => '#evidence-' + item.id === target)!;
    expect(list(target).find('a').attr('href')).toBe(record.url);
    const number = list(target).index() + 1;
    expect(claim(link).attr('aria-label')).toBe('Quelle ' + number);
    expect(claim(link).text()).toBe('[' + number + ']');
  });
  expect(() => references({ ...citations, sources: [] })).toThrow('Unresolved evidence');
}, 60000);

test('keeps section links visible in both directions after replacing main', async () => {
  const items = [
    { id: 'overview', label: 'Überblick' },
    { id: 'curriculum', label: 'Studieninhalte'.repeat(5) },
    { id: 'contact', label: 'Kontakt' },
  ];
  const html = await renderFixture('src/components/SectionNavigation.astro', { items });
  const $ = load(html);
  $('main').append(items.map(item => '<section id="' + item.id + '">' + item.label + '</section>').join(''));
  const browser = await chromium.launch();
  try {
    for (const width of [320, 390, 768, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 800 }, hasTouch: true });
      page.setDefaultTimeout(3000);
      await page.setContent($.html());
      await page.evaluate(() => {
        const main = document.querySelector('main')!;
        main.replaceWith(main.cloneNode(true));
      });
      const links = page.locator('nav a');
      expect(await links.allTextContents()).toEqual(items.map(item => item.label));
      expect(await page.locator('#faq, [href="#faq"]').count()).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      if (width < 768) {
        await page.getByRole('button', { name: 'Nach rechts scrollen' }).tap();
        expect(await page.locator('.links').evaluate(row => row.scrollLeft)).toBeGreaterThan(0);
        await page.getByRole('button', { name: 'Nach links scrollen' }).tap();
      }
      await links.first().focus();
      for (const [index, key] of [[1, 'Tab'], [2, 'Tab'], [1, 'Shift+Tab'], [0, 'Shift+Tab']] as const) {
        await page.keyboard.press(key);
        expect(await links.nth(index).evaluate(link => {
          const box = link.getBoundingClientRect();
          const row = link.parentElement!.getBoundingClientRect();
          return link === document.activeElement && box.left >= row.left - 1 && box.right <= row.right + 1;
        })).toBe(true);
      }
      for (const [index, item] of items.entries()) {
        await links.nth(index).press('Enter');
        expect(await page.evaluate(() => location.hash)).toBe('#' + item.id);
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}, 60000);
