import { expect, test } from '../../setup/test-setup';

// Timeout constants for CI environment stability
const SERVICES_LOAD_TIMEOUT = 45000; // Bundle visibility can be slow in CI
const BUTTON_STABILITY_TIMEOUT = 5000; // Wait for button to stabilize before click
const BUTTON_CLICK_TIMEOUT = 10000; // Allow extra time for click in slow CI

test.describe('Favorite Services (E2E User Flow)', () => {
  test.beforeEach(async ({ page }) => {
    page.on('load', async () => {
      await page.evaluate(() => document.getElementById('webpack-dev-server-client-overlay')?.remove()).catch(() => {});
    });
  });

  test('should favorite on the page and unfavorite from the header dropdown', async ({ page }) => {
    test.slow();
    const serviceToTest = 'Groups';
    const viewports = [
      { name: 'narrow tablet', width: 768, height: 1024 },
      { name: '1080p', width: 1920, height: 1080 },
    ];

    for (const viewport of viewports) {
      await test.step(`favorite appears in the dropdown at ${viewport.name}`, async () => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });

        // Temporary diagnostic: wait for ChromeProvider identity initialization before changing favorites.
        const identityWaitStartedAt = Date.now();
        const identityResponsePromise = page.waitForResponse(
          (response) => {
            const url = new URL(response.url());
            return url.pathname === '/api/chrome-service/v1/user' && response.request().method() === 'GET';
          },
          { timeout: SERVICES_LOAD_TIMEOUT }
        );
        await page.goto('/');
        const identityResponse = await identityResponsePromise;
        const identityBody = (await identityResponse.json().catch(() => ({}))) as {
          data?: { favoritePages?: Array<{ pathname?: string; favorite?: boolean }> };
        };
        const initialGroupsFavorites =
          identityBody.data?.favoritePages?.filter(({ pathname }) => pathname?.includes('/groups')).map(({ pathname, favorite }) => ({ pathname, favorite })) ??
          [];
        console.info(`Favorite Services diagnostic: GET /user returned ${identityResponse.status()} in ${Date.now() - identityWaitStartedAt}ms`, {
          groupsFavorites: initialGroupsFavorites,
        });
        expect(identityResponse.ok(), 'ChromeProvider identity request should succeed').toBeTruthy();

        await expect(page.getByRole('button', { name: /User Avatar/ })).toBeVisible({ timeout: SERVICES_LOAD_TIMEOUT });
        const servicesToggle = page.getByRole('button', { name: 'Red Hat Hybrid Cloud Console' });
        await expect(servicesToggle).toBeVisible();
        await servicesToggle.click();
        await page.getByRole('region', { name: 'Service categories' }).getByRole('link', { name: 'View all services' }).click();

        // Wait for all services to render
        await expect(page.getByRole('heading', { name: 'All Services', level: 2 })).toBeVisible({ timeout: SERVICES_LOAD_TIMEOUT });
        await page.getByText(serviceToTest).scrollIntoViewIfNeeded();

        // Favorite a specific service on the page (if it is not already favorited)
        const favoriteButton = page.getByLabel(new RegExp(`^(Favorite|Unfavorite) ${serviceToTest}$`));
        await expect(favoriteButton).toBeVisible();
        const isFavorited = (await favoriteButton.getAttribute('aria-label')) === `Unfavorite ${serviceToTest}`;
        const groupsPath = await page.getByRole('link', { name: serviceToTest, exact: true }).getAttribute('href');
        console.info('Favorite Services diagnostic: All Services Groups entry', { groupsPath, isFavorited });

        if (!isFavorited) {
          const favoriteRequestPromise = page.waitForRequest(
            (request) => {
              const url = new URL(request.url());
              return url.pathname === '/api/chrome-service/v1/favorite-pages' && request.method() === 'POST';
            },
            { timeout: SERVICES_LOAD_TIMEOUT }
          );
          const favoriteResponsePromise = page.waitForResponse(
            (response) => {
              const url = new URL(response.url());
              return url.pathname === '/api/chrome-service/v1/favorite-pages' && response.request().method() === 'POST';
            },
            { timeout: SERVICES_LOAD_TIMEOUT }
          );
          await favoriteButton.click();
          const [favoriteRequest, favoriteResponse] = await Promise.all([favoriteRequestPromise, favoriteResponsePromise]);
          const requestedFavorite = favoriteRequest.postDataJSON() as { pathname?: string; favorite?: boolean };
          const favoriteResponseBodyText = await favoriteResponse.text();
          const favoriteBody = (() => {
            try {
              return JSON.parse(favoriteResponseBodyText) as {
                data?: Array<{ pathname?: string; favorite?: boolean }>;
              };
            } catch {
              return {};
            }
          })();
          const returnedGroupsFavorites =
            favoriteBody.data?.filter(({ pathname }) => pathname?.includes('/groups')).map(({ pathname, favorite }) => ({ pathname, favorite })) ?? [];
          console.info('Favorite Services diagnostic: favorite-pages POST', {
            status: favoriteResponse.status(),
            ok: favoriteResponse.ok(),
            requested: requestedFavorite,
            responseBody: favoriteResponseBodyText,
            returnedGroupsFavorites,
          });
          expect(favoriteResponse.ok(), 'favorite-pages request should succeed').toBeTruthy();
          await expect(page.getByLabel(`Unfavorite ${serviceToTest}`)).toBeVisible();
        } else {
          console.info('Favorite Services diagnostic: Groups was already favorited before the test click');
        }

        // Open the All Services drop-down menu and verify the link is visible in this viewport.
        await page.getByRole('button', { name: 'Red Hat Hybrid Cloud Console' }).click();
        const favoritesMenu = page.getByRole('menu');
        const renderedGroupsMenuItems = favoritesMenu.getByRole('menuitem').filter({ hasText: serviceToTest });
        console.info('Favorite Services diagnostic: rendered Groups menu items', {
          count: await renderedGroupsMenuItems.count(),
          snapshot: await renderedGroupsMenuItems.ariaSnapshot(),
        });
        const favoriteItem = favoritesMenu.getByRole('menuitem', { name: new RegExp(`^(?!Unfavorite).*${serviceToTest}$`) });
        await expect(favoriteItem).toBeVisible({ timeout: BUTTON_STABILITY_TIMEOUT });
        await expect(favoriteItem).toBeInViewport();

        const unfavoriteAction = favoritesMenu.getByRole('menuitem', { name: new RegExp(`^Unfavorite .*${serviceToTest}$`) });
        await expect(unfavoriteAction).toBeVisible({ timeout: BUTTON_STABILITY_TIMEOUT });
        await unfavoriteAction.click({ timeout: BUTTON_CLICK_TIMEOUT });

        // Assert that the service is no longer in the favorites dropdown
        await expect(favoriteItem).toHaveCount(0);

        // Close the drop-down menu and confirm the page now offers to favorite the service.
        await page.getByRole('button', { name: 'Red Hat Hybrid Cloud Console' }).click();
        await expect(page.getByLabel(`Favorite ${serviceToTest}`)).toBeVisible();
      });
    }
  });
});
