import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../setup/test-setup';

const REMOTE_ENTRY = '**/lightwellExperience*.js';
const FALLBACK = '[data-ouia-component-id="remote-module-loader"]';

const delayRemoteEntry = async (page: Page, delayMs = 1500) => {
  await page.route(REMOTE_ENTRY, async (route) => {
    const response = await route.fetch();
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    await route.fulfill({ response });
  });
};

const top = async (locator: Locator) => (await locator.boundingBox())?.y;

test.describe('Lightwell loading handoff', () => {
  for (const path of ['/lightwell/lens/', '/lightwell/beacon']) {
    test(`keeps the shell in place while the remote loads (${path})`, async ({ page }) => {
      await delayRemoteEntry(page);
      await page.goto(path, { waitUntil: 'commit' });

      const masthead = page.locator('.chr-c-masthead').first();
      const subnav = page.locator('.chr-c-page-subnav');
      await expect(subnav).toBeVisible({ timeout: 30_000 });
      await expect(page.locator(FALLBACK).first()).toBeVisible();

      const before = { masthead: await top(masthead), subnav: await top(subnav) };

      await expect(page.locator(FALLBACK)).toHaveCount(0, { timeout: 30_000 });

      const after = { masthead: await top(masthead), subnav: await top(subnav) };
      expect(before.masthead).toBeDefined();
      expect(before.subnav).toBeDefined();
      expect(Math.abs((before.masthead ?? 0) - (after.masthead ?? 0))).toBeLessThanOrEqual(1);
      expect(Math.abs((before.subnav ?? 0) - (after.subnav ?? 0))).toBeLessThanOrEqual(1);
    });
  }
});
