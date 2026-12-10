import { expect, test } from '../../setup/test-setup';
import { login } from '../../helpers/auth';
import { AUTH_TIMEOUT, UI_VISIBILITY_TIMEOUT } from '../../setup/constants';

test.describe('Authentication', () => {
  // Override storage state to start unauthenticated for login flow tests
  test.use({ storageState: { cookies: [], origins: [] } });

  // SSO authentication can be slow in CI - use AUTH_TIMEOUT for all tests
  test.describe.configure({ timeout: AUTH_TIMEOUT });

  test('should successfully login and verify authenticated state', async ({ page }) => {
    await login(page);

    // Verify we're on the home page
    await expect(page).toHaveURL('/');

    // Verify analytics is disabled (as set in login helper)
    const analyticsDisabled = await page.evaluate(() => {
      return localStorage.getItem('chrome:analytics:disable');
    });
    expect(analyticsDisabled).toBe('true');

    const segmentDisabled = await page.evaluate(() => {
      return localStorage.getItem('chrome:segment:disable');
    });
    expect(segmentDisabled).toBe('true');
  });

  test('should display user menu with expected items when clicked', async ({ page }) => {
    await login(page);

    const userMenu = page.getByRole('button', { name: /User Avatar/ });
    await expect(userMenu).toBeVisible({ timeout: UI_VISIBILITY_TIMEOUT });

    // Click to open the user menu
    await userMenu.click();

    // Verify key menu items are present
    const menu = page.locator('[data-ouia-component-id="chrome-user-menu"]');
    await expect(menu.getByText('Username')).toBeVisible();
    await expect(menu.getByText(/My (user )?access/i)).toBeVisible();
    await expect(menu.getByText('User preferences')).toBeVisible();
    await expect(menu.getByText('Log out')).toBeVisible();
  });

  test('should maintain authenticated state across page navigation', async ({ page }) => {
    await login(page);

    // Navigate to a different page
    await page.goto('/settings/learning-resources');
    await expect(page).toHaveURL('/settings/learning-resources');

    // Verify still authenticated - allow time for page hydration in CI
    const userMenu = page.getByRole('button', { name: /User Avatar/ });
    await expect(userMenu).toBeVisible({ timeout: UI_VISIBILITY_TIMEOUT });
  });
});
