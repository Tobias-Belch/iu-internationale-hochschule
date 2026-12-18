import { load } from 'cheerio';
import { chromium } from 'playwright';
import { expect, test } from 'vitest';
import { makeBundle } from '../fixtures/index.ts';
import { renderFixture } from '../layout/render.ts';

function choices(slug: 'bwl' | 'psychologie') {
  const { programme, sources, evidence, destinations } = makeBundle(slug);
  const citations = { claims: programme.claims, sources, evidence };
  const cards = programme.offerings.map(offering => {
    const target = destinations.find(item => item.id === offering.applicationDestinationId);
    if (!target || target.purpose !== 'application') throw new Error('Missing fixture application');
    return { offering, action: {
      label: offering.format === 'dual' ? 'Fürs duale Studium bewerben' : 'Fürs Fernstudium bewerben',
      href: target.url, destinationId: target.id, primary: false,
    } };
  });
  const primary = { ...cards[0].action, primary: true };
  return {
    hero: { programme, citations, warning: programme.warning ?? null, intro: programme.intro, benefit: null, primary },
    formats: { cards, citations, partial: programme.partial },
  };
}

const heroPath = 'src/components/Hero.astro';
const formatsPath = 'src/components/StudyFormats.astro';

test('keeps the qualification limit ahead of both shortcuts and outside every replacement', async () => {
  const { hero, formats } = choices('psychologie');
  const $ = load(await renderFixture(heroPath, hero));
  expect($('#hero [data-slot]').length).toBe(3);
  expect($('[data-slot="benefit"]').text()).toBe('');
  expect($('[data-warning]').text()).toContain(hero.warning!.text);
  expect($('[data-warning]').parents('[data-slot]')).toHaveLength(0);
  expect($('[data-warning] a').attr('href')).toBe('#evidence-psychologie-evidence-warning');
  expect($('[data-warning]').nextAll().find('a').map((_, a) => $(a).attr('href')).get())
    .toEqual([hero.primary.href, '#brochure']);
  expect($('[data-primary]')).toHaveLength(1);
  expect($('[data-primary]').attr('data-destination')).toBe(hero.primary.destinationId);
  expect($('#hero').text()).not.toContain('Duales Studium');

  const cards = load(await renderFixture(formatsPath, { ...formats, partial: true }));
  expect(cards('article')).toHaveLength(1);
  expect(cards('h2').text()).not.toContain('Vergleich');
  expect(cards('section').text()).toContain('nur einen Teil');
  expect(cards('[data-primary]')).toHaveLength(0);

  const fallback = { label: 'Zum Studienmodell', primary: true, href: '#study-formats', destinationId: null };
  const fragment = load(await renderFixture(heroPath, { ...hero, primary: fallback, fragment: 'primary' }));
  expect(fragment('main > a[data-primary]').text()).toBe(fallback.label);
  expect(fragment('main a').attr('href')).toBe(fallback.href);
  expect(fragment('[data-warning], [data-slot], [data-destination]')).toHaveLength(0);
}, 90000);

test('preserves long copy, alternatives and cited facts through fragment rendering', async () => {
  const { hero, formats } = choices('bwl');
  const intro = hero.programme.overview[0];
  const html = await renderFixture(heroPath, { ...hero, intro });
  const $ = load(html);
  expect($('#hero').text()).toContain('Fernstudium · Duales Studium');
  expect($('h1').text()).toContain(hero.programme.name.text);
  expect($('[data-slot="intro"]').text()).toContain(intro.text);
  const alternative = load(await renderFixture(heroPath, { ...hero, intro, fragment: 'intro' }));
  expect(alternative('main').html()?.trim()).toBe($('[data-slot="intro"]').html()?.trim());

  const live = load(await renderFixture(formatsPath, formats));
  expect(live('h2').text()).toContain('Vergleich');
  expect(live('article').first().attr('id')).toBe('offering-virtual');
  const cards = [...formats.cards].reverse();
  const replacement = load(await renderFixture(formatsPath, { ...formats, cards, fragment: 'cards' }));
  expect(replacement('main > article').map((_, item) => item.attribs.id).get())
    .toEqual(['offering-dual', 'offering-virtual']);
  for (const { offering, action } of cards) {
    const article = replacement('#offering-' + offering.format);
    expect(article.find('[data-destination]').attr('href')).toBe(action.href);
    expect(article.text()).toContain(offering.tuition.text);
    const benefit = offering.benefits[0];
    const variant = load(await renderFixture(heroPath, { ...hero, benefit, fragment: 'benefit' }));
    const selector = '[data-claim="' + benefit.claimIds[0] + '"] a';
    expect(variant(selector).attr('href')).toBe('#evidence-bwl-evidence-' + offering.format + '-' +
      (offering.format === 'dual' ? 'fees' : 'flexibility'));
    expect(article.find(selector).attr('href')).toBe(variant(selector).attr('href'));
  }

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ javaScriptEnabled: false });
    const original = live.html();
    live('[data-slot="cards"]').html(replacement('main').html()!);
    for (const markup of [html, original, live.html()]) {
      await page.setContent(markup);
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        if (markup === html) {
          const [highlight, claim] = await page.locator('h1 span').evaluateAll(nodes =>
            nodes.map(node => getComputedStyle(node).paddingLeft));
          expect(parseFloat(highlight)).toBeGreaterThan(0);
          expect(claim).toBe('0px');
        } else {
          const [first, second] = await page.locator('article').evaluateAll(nodes =>
            nodes.map(node => node.getBoundingClientRect().top));
          if (width <= 850) expect(second).toBeGreaterThan(first);
          else expect(second).toBe(first);
        }
      }
    }
  } finally {
    await browser.close();
  }
}, 120000);
