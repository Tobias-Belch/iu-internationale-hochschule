import { load } from 'cheerio';
import { expect, test } from 'vitest';
import { makeBundle } from '../fixtures/index.ts';
import { renderFixture } from '../layout/render.ts';

test.each([
  ['bwl', null, 'Betriebswirtschaftslehre'],
  ['bwl', 'dual', 'Betriebswirtschaftslehre'],
  ['psychologie', 'virtual', 'Psychologie'],
] as const)('renders safe defaults for %s / %s', async (slug, format, title) => {
  const { programme } = makeBundle(slug);
  const $ = load(await renderFixture('src/components/Brochure.astro', {
    defaults: { programme: slug, format },
    formats: programme.offerings.map(item => item.format),
  }));
  expect($('#brochure legend').text()).toContain('Demo');
  expect($('#brochure-note + label').text()).toContain('Vorname');
  expect($('#brochure-note').text()).toContain('erfundene');
  expect($('form, input[name], select[name], button[type=submit]')).toHaveLength(0);
  expect($('button[type=button][disabled]')).toHaveLength(1);
  expect($('input:disabled, input[readonly]')).toHaveLength(0);
  expect($('label input[required][autocomplete=off]').map((_, el) => $(el).val()).get())
    .toEqual(['Mika', 'Muster', 'mika.muster@example.invalid', title]);
  expect($('select')).toHaveLength(slug === 'bwl' ? 1 : 0);
  if (slug === 'bwl') expect($('select').val()).toBe(format ?? '');
}, 60000);
