import { expect, test } from '../../setup/test-setup';
import type { Page, Response } from '@playwright/test';

// Timeout constants for CI environment stability
const SERVICES_LOAD_TIMEOUT = 45000; // Bundle visibility can be slow in CI
const BUTTON_CLICK_TIMEOUT = 10000; // Allow extra time for click in slow CI
const FAVORITE_REQUEST_TIMEOUT = 45000; // Stage favorite mutations can be slow

const favoriteResponse = (page: Page, pathname: string, favorite: boolean): Promise<Response> =>
  page.waitForResponse(
    (response) => {
      const request = response.request();
      if (new URL(response.url()).pathname !== '/api/chrome-service/v1/favorite-pages' || request.method() !== 'POST') {
        return false;
      }
      const body = request.postDataJSON();
      return body?.pathname === pathname && body?.favorite === favorite;
    },
    { timeout: FAVORITE_REQUEST_TIMEOUT }
  );

test.describe('Favorite Services (E2E User Flow)', () => {
  test.beforeEach(async ({ page }) => {
    page.on('load', async () => {
      await page.evaluate(() => document.getElementById('webpack-dev-server-client-overlay')?.remove()).catch(() => {});
    });
  });

  test('should favorite on the page and unfavorite from the header dropdown', async ({ page }) => {
    test.skip(
      true,
      'Flaky in CI while the Groups favorite is missing from the rendered page button; tracked in RHCLOUD-54060.'
    );
    test.slow();
    const serviceToTest = 'Groups';
    const pathname = '/iam/user-access/groups';
    const quickstartIdSelector = '[data-quickstart-id="iam_user-access_groups"]';

    await page.goto('/allservices');
    await page.waitForLoadState('load');
    // Wait for all services to render
    await expect(page.getByRole('heading', { name: 'All Services', level: 2 })).toBeVisible({ timeout: SERVICES_LOAD_TIMEOUT });
    await page.getByText(serviceToTest).scrollIntoViewIfNeeded();

    // 3. Favorite a specific service on the page (if not already favorited)
    const favoriteButton = page.getByLabel(new RegExp(`^(Unfavorite|Favorite) ${serviceToTest}$`));
    const isFavorited = (await favoriteButton.getAttribute('aria-label')) === `Unfavorite ${serviceToTest}`;

    if (!isFavorited) {
      const [response] = await Promise.all([favoriteResponse(page, pathname, true), favoriteButton.click()]);
      expect(response.ok()).toBeTruthy();
    }
    await expect(page.getByLabel(`Unfavorite ${serviceToTest}`, { exact: true })).toBeVisible();

    // 4. Open the All Services drop-down menu
    await page.getByRole('button', { name: 'Red Hat Hybrid Cloud Console' }).click();

    // 5. Confirm that the favorite service appears in the dropdown
    const sidebar = page.locator('.pf-v6-c-sidebar__content');
    await expect(sidebar).toBeVisible();

    // PatternFly renders the action as a sibling of the link inside the list item.
    const favoriteItem = sidebar.locator('li').filter({ has: page.locator(quickstartIdSelector) });
    await expect(favoriteItem).toBeVisible({ timeout: SERVICES_LOAD_TIMEOUT });
    const unfavoriteButton = favoriteItem.getByRole('menuitem', { name: /^Unfavorite .*Groups$/ });
    const [response] = await Promise.all([favoriteResponse(page, pathname, false), unfavoriteButton.click({ timeout: BUTTON_CLICK_TIMEOUT })]);
    expect(response.ok()).toBeTruthy();

    // Assert that the service is no longer in the favorites dropdown
    await expect(sidebar.locator(quickstartIdSelector)).not.toBeVisible();

    // 7. Close the drop-down menu
    await page.getByRole('button', { name: 'Red Hat Hybrid Cloud Console' }).click();

    // 8. On the all-services page, confirm the service is no longer favorite
    await expect(page.getByLabel(`Favorite ${serviceToTest}`, { exact: true })).toBeVisible();
  });
});
