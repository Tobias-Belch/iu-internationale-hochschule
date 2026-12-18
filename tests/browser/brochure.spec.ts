import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { makeBundle } from '../fixtures/index.ts';
import { renderFixture } from '../layout/render.ts';

const url = 'https://example.invalid/projekt/bwl/';
let html: string;

test.beforeAll(async () => {
  test.setTimeout(60000);
  const { programme } = makeBundle('bwl');
  const shell = await renderFixture('src/components/Brochure.astro', {
    defaults: { programme: 'bwl', format: 'dual' },
    formats: programme.offerings.map(item => item.format),
  });
  html = shell.replace('<fieldset', '<h1>Duales Studium</h1><h2>Studieninhalte</h2><fieldset');
});

for (const viewportWidth of [320, 1280, null]) {
  const javaScriptEnabled = viewportWidth !== null;
  test.describe(javaScriptEnabled ? 'local simulation ' + viewportWidth : 'without scripts', () => {
    test.use({ javaScriptEnabled });
    test('keeps edits private and activation safe', async ({ page, context }) => {
      const requests: string[] = [];
      const logs: string[] = [];
      page.on('console', message => logs.push(message.text()));
      page.on('pageerror', error => logs.push(error.message));
      await context.route('**/*', route => {
        requests.push(route.request().url());
        if (requests.length === 1 && requests[0] === url) {
          return route.fulfill({ contentType: 'text/html', body: html });
        }
        return route.abort();
      });
      await page.goto(url);
      const button = page.getByRole('button');
      const status = page.getByRole('status');
      const email = page.getByLabel('E-Mail-Adresse');
      const format = page.getByRole('combobox');
      const audit = async () => {
        const result = await new AxeBuilder({ page }).withTags([
          'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa',
        ]).analyze();
        expect(result.violations).toEqual([]);
        if (result.incomplete.length) console.warn(result.incomplete.map(item => item.id));
      };
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      }
      await page.setViewportSize({ width: viewportWidth ?? 390, height: 900 });
      if (javaScriptEnabled) await audit();
      await expect(format).toHaveValue('dual');
      await format.selectOption('virtual');
      await page.getByLabel('Vorname').fill('Testfigur');
      await email.fill('ungueltig');
      await email.press('Enter');
      await expect(page.locator('main > h1 + h2 + #brochure')).toBeVisible();
      await expect(page.locator('h1')).toHaveText('Duales Studium');
      if (javaScriptEnabled) {
        await button.click();
        await expect(email).toBeFocused();
        await expect(email).toHaveAttribute('type', 'email');
        await expect(status).toBeEmpty();
      } else {
        await expect(button).toBeDisabled();
      }
      await email.fill('testfigur@example.invalid');
      await email.press('Enter');
      await expect(status).toBeEmpty();
      if (javaScriptEnabled) {
        await audit();
        await page.clock.install();
        await page.clock.pauseAt(new Date(Date.now() + 10000));
        await format.focus();
        await page.keyboard.press('Tab');
        await expect(button).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(button).toBeDisabled();
        await expect(status).toBeFocused();
        await expect(status).toHaveText('Wird gesendet …');
        await expect(page.locator('[data-spinner]')).toBeVisible();
        await page.clock.runFor(1000);
        await button.dispatchEvent('click');
        await page.clock.runFor(1499);
        await expect(status).toHaveText('Wird gesendet …');
        await page.clock.runFor(1);
        await expect(status).toHaveText('Anfrage erfolgreich simuliert.');
        await expect(page.locator('[data-spinner]')).toBeHidden();
        await expect(button).toBeEnabled();
        await page.clock.resume();
        await audit();
        await button.click();
        await expect(status).toHaveText('Wird gesendet …');
        await audit();
        await expect(status).toHaveText('Anfrage erfolgreich simuliert.');
      }
      expect(page.url()).toBe(url);
      expect(requests).toEqual([url]);
      expect(logs).toEqual([]);
      expect(await context.storageState({ indexedDB: true })).toEqual({ cookies: [], origins: [] });
      expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
    });
  });
}
