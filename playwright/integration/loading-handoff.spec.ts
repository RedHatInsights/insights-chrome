import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../setup/test-setup';

const REMOTE_ENTRY = '**/lightwellExperience*.js';
const FALLBACK = '[data-ouia-component-id="remote-module-loader"]';

// Holds the remote entry until `release` is called, so the loading state is measured deterministically.
const holdRemoteEntry = async (page: Page) => {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  let markIntercepted = () => {};
  const intercepted = new Promise<void>((resolve) => (markIntercepted = resolve));

  await page.route(REMOTE_ENTRY, async (route) => {
    markIntercepted();
    const response = await route.fetch();
    await released;
    await route.fulfill({ response });
  });

  return { intercepted, release };
};

const top = async (locator: Locator) => (await locator.boundingBox())?.y;

test.describe('Lightwell loading handoff', () => {
  for (const path of ['/lightwell/lens/', '/lightwell/beacon']) {
    test(`keeps the shell in place while the remote loads (${path})`, async ({ page }) => {
      const remote = await holdRemoteEntry(page);
      try {
        await page.goto(path, { waitUntil: 'commit' });
        await remote.intercepted;

        const masthead = page.locator('.chr-c-masthead').first();
        const subnav = page.locator('.chr-c-page-subnav');
        await expect(subnav).toBeVisible({ timeout: 30_000 });
        await expect(page.locator(FALLBACK).first()).toBeVisible();

        const before = { masthead: await top(masthead), subnav: await top(subnav) };

        remote.release();
        await expect(page.locator(FALLBACK)).toHaveCount(0, { timeout: 30_000 });

        const after = { masthead: await top(masthead), subnav: await top(subnav) };
        expect(before.masthead).toBeDefined();
        expect(before.subnav).toBeDefined();
        expect(Math.abs((before.masthead ?? 0) - (after.masthead ?? 0))).toBeLessThanOrEqual(1);
        expect(Math.abs((before.subnav ?? 0) - (after.subnav ?? 0))).toBeLessThanOrEqual(1);
      } finally {
        remote.release();
      }
    });
  }
});
