import type { Page } from '@playwright/test';
import { expect, test } from '../setup/test-setup';

const OVERLAY = '[data-ouia-component-id="page-loading-overlay"]';
const REMOTE_ENTRY = '**/lightwellExperience*.js';

const delayRemoteEntry = async (page: Page, delayMs = 1200) => {
  await page.route(REMOTE_ENTRY, async (route) => {
    const response = await route.fetch();
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    await route.fulfill({ response });
  });
};

test.describe('Lightwell loading handoff', () => {
  test('keeps the masthead in place while the remote loads', async ({ page }) => {
    await delayRemoteEntry(page);
    await page.goto('/lightwell/lens/', { waitUntil: 'commit' });

    const overlay = page.locator(OVERLAY);
    await expect(overlay).toBeVisible();

    const masthead = page.locator('.pf-v6-c-masthead').first();
    const before = await masthead.boundingBox();

    await expect(overlay).toBeHidden({ timeout: 30_000 });

    const after = await masthead.boundingBox();
    expect(before?.y).toBeDefined();
    expect(after?.y).toBeDefined();
    expect(Math.abs((before?.y ?? 0) - (after?.y ?? 0))).toBeLessThanOrEqual(1);
  });

  test('shows the same overlay for a non-repositories deep link', async ({ page }) => {
    await delayRemoteEntry(page, 800);
    await page.goto('/lightwell/beacon', { waitUntil: 'commit' });

    const overlay = page.locator(OVERLAY);
    await expect(overlay).toBeVisible();
    await expect(overlay).toBeHidden({ timeout: 30_000 });
  });
});
