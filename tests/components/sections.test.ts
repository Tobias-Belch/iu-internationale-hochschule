import { load } from 'cheerio';
import { expect, test } from 'vitest';
import { makeBundle } from '../fixtures/index.ts';
import { renderFixture } from '../layout/render.ts';

const { programme, evidence, sources, destinations } = makeBundle('bwl');
const citations = { claims: programme.claims, evidence, sources };

test.each(['overview', 'curriculum', 'admission', 'careers', 'faq', 'contact'] as const)(
  'renders cited %s in editorial order', async id => {
    const component = id === 'faq' ? 'FAQ' : id[0].toUpperCase() + id.slice(1);
    const statements = [...programme[id]!, programme.offerings[0].duration];
    const source = destinations.find(item => item.purpose === 'source')!;
    if (source.purpose !== 'source') throw new Error('Expected source');
    const advice = { ...source, id: 'bwl-destination-advice', url: 'https://example.invalid/advice', purpose: 'advice', verification: {
      ...source.verification!, observedPurpose: 'advice',
    } };
    const html = await renderFixture('src/components/' + component + '.astro', {
      statements, citations, destinations: [...destinations, advice,
        { ...advice, id: 'failed', verification: { ...advice.verification, result: 'failed' } }],
    }, { brochure: '<div id="brochure"></div>' });
    const $ = load(html);
    const section = $('main > section#' + id + '[data-section="' + id + '"]');
    expect(section.children().first().is('h2')).toBe(true);
    statements.forEach(({ text, claimIds }, index) => {
      const claim = section.find('p > [data-claim]').eq(index);
      expect(claim.attr('data-claim')).toBe(claimIds[0]);
      expect(claim.text()).toContain(text);
      const record = citations.claims.find(item => item.id === claimIds[0])!;
      expect(claim.find('a').attr('href')).toBe('#evidence-' + record.evidenceIds[0]);
    });
    if (id === 'curriculum') expect(section.children().last().attr('id')).toBe('brochure');
    if (id === 'contact') {
      expect(section.find('[data-destination]')).toHaveLength(1);
      expect(section.find('[data-destination]').attr('href')).toBe(advice.url);
    }
  }, 120000);

test('omits empty optional sections', async () => {
  for (const component of ['FAQ', 'Related']) {
    const html = await renderFixture('src/components/' + component + '.astro',
      { citations, statements: [], items: [] });
    expect(load(html)('main section, [data-slot]')).toHaveLength(0);
  }
}, 120000);

test('keeps the resolved exploration links and citations in both rendering modes', async () => {
  const label = { ...programme.related![0].label, text: 'Studiengang <Beispiel>'.repeat(10) };
  const hrefs = ['../psychologie/?intent=explore&format=virtual', '../beispiel/?intent=explore'];
  const props = { items: hrefs.map(href => ({ label, href })), citations };
  const path = 'src/components/Related.astro';
  const live = load(await renderFixture(path, props));
  const fragment = load(await renderFixture(path, { ...props, fragment: 'related-links' }));
  const target = live('#related[data-section=related] [data-slot=related-links]');
  expect(target.html()?.trim()).toBe(fragment('main').html()?.trim());
  expect(target.find('h3 [data-claim] a')).toHaveLength(2);
  expect(target.find('h3').first().text()).toContain(label.text);
  expect(target.find('a[href^=".."]').map((_, a) => live(a).attr('href')).get()).toEqual(hrefs);
}, 120000);
