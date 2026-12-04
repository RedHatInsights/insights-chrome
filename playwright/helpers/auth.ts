/**
 * Authentication utilities for Playwright tests.
 *
 * This file re-exports functions from the shared @redhat-cloud-services/playwright-test-auth
 * package and provides insights-chrome specific utilities.
 *
 * NOTE: Most tests should rely on global setup (playwright/setup/global-setup.ts) for
 * authentication. These helpers support manual login and reading the authenticated identity.
 */
import type { Page } from '@playwright/test';
import type {} from '@redhat-cloud-services/types';
import { disableCookiePrompt, login as sharedLogin } from '@redhat-cloud-services/playwright-test-auth';
import { AUTH_TIMEOUT } from '../setup/constants';

/**
 * Performs Red Hat SSO login with analytics disabled.
 *
 * IMPORTANT: Most tests should NOT call this directly. Global setup handles authentication
 * automatically via storage state. Use this only for tests that specifically test login flows.
 */
export async function login(page: Page) {
  const user = process.env.E2E_USER;
  const password = process.env.E2E_PASSWORD;

  if (!user || !password) {
    throw new Error('E2E_USER and E2E_PASSWORD environment variables must be set');
  }

  // Block TrustArc consent requests
  await disableCookiePrompt(page);

  // Navigate to the login page
  await page.goto('/');

  // SSO may return directly to Console Home. The shared package expects a login form.
  const userMenu = page.getByRole('button', { name: /User Avatar/ });
  const username = page.getByLabel('Red Hat login').filter({ visible: true });
  const lockdown = page.getByText('Lockdown', { exact: false }).filter({ visible: true });
  await userMenu.or(username).or(lockdown).first().waitFor({ state: 'visible', timeout: AUTH_TIMEOUT });
  if (!(await userMenu.isVisible())) {
    // Keep credential entry and lockdown detection in the shared authentication package.
    await sharedLogin(page, user, password);
  }

  // Disable analytics integrations (insights-chrome specific)
  await page.evaluate(() => {
    localStorage.setItem('chrome:analytics:disable', 'true');
    localStorage.setItem('chrome:segment:disable', 'true');
  });

  // Verify we're logged in by checking for user menu toggle
  await page.getByRole('button', { name: /User Avatar/ }).waitFor({
    state: 'visible',
    timeout: 60000,
  });
}

/** Reads the authenticated user's EBS account number after Chrome has loaded. */
export function getUserAccountNumber(page: Page): Promise<string | undefined> {
  return page.evaluate(async () => {
    // eslint-disable-next-line rulesdir/no-chrome-api-call-from-window -- Browser tests use the page's Chrome API.
    const user = await window.insights.chrome.auth.getUser();
    if (!user) {
      throw new Error('Chrome auth did not return an authenticated user');
    }
    const accountNumber = user.identity.account_number;
    return typeof accountNumber === 'string' && accountNumber !== '' ? accountNumber : undefined;
  });
}

/**
 * Extracts the logged-in user's full name from OIDC localStorage data.
 *
 * @param page - Playwright Page object
 * @returns Promise resolving to the user's full name (first + last)
 * @throws Error if OIDC data not found or incomplete
 */
export async function getUserFullName(page: Page): Promise<string> {
  return page.evaluate(() => {
    const oidcKey = Object.keys(localStorage).find((key) => key.startsWith('oidc.user:'));
    if (!oidcKey) throw new Error('OIDC user key was not found in localStorage');
    const rawUser = localStorage.getItem(oidcKey);
    if (!rawUser) throw new Error(`OIDC user payload missing for key: ${oidcKey}`);
    const parsedUser = JSON.parse(rawUser);
    const firstName = parsedUser.profile?.first_name;
    const lastName = parsedUser.profile?.last_name;
    if (!firstName || !lastName) {
      throw new Error('OIDC profile is missing first_name and/or last_name');
    }
    return `${firstName} ${lastName}`;
  });
}
