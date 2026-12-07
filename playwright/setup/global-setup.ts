import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { chromium } from 'playwright';
import type { FullConfig } from '@playwright/test';
import { disableCookiePrompt, login } from '@redhat-cloud-services/playwright-test-auth';
import { AUTH_TIMEOUT, NAVIGATION_TIMEOUT } from './constants';
import { AUTH_STORAGE_STATE_PATH, clearAuthStorageState, requireE2ECredentials } from '../helpers/auth-config';

const BOOTSTRAP_CONFIG_PATHS = [
  '/api/chrome-service/v1/static/sso-config-generated.json',
  '/apps/chrome/operator-generated/fed-modules.json',
  '/api/chrome-service/v1/static/fed-modules-generated.json',
];

async function globalSetup(config: FullConfig) {
  const { storageState, baseURL } = config.projects[0].use;
  await clearAuthStorageState(typeof storageState === 'string' ? storageState : AUTH_STORAGE_STATE_PATH);

  // Infrastructure checks explicitly opt out and manage auth independently.
  if (process.env.PLAYWRIGHT_SKIP_AUTH_SETUP === 'true') {
    return;
  }

  if (typeof storageState !== 'string') {
    throw new Error('Playwright authenticated runs require storageState to be configured as a file path');
  }

  await mkdir(dirname(storageState), { recursive: true });
  const { user, password } = requireE2ECredentials(process.env);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    baseURL: baseURL,
  });
  const page = await context.newPage();
  const bootstrapStatuses = new Map<string, number | string>(BOOTSTRAP_CONFIG_PATHS.map((path) => [path, 'not observed']));
  let reachedOidcAuthorization = false;

  page.on('response', (response) => {
    const { pathname } = new URL(response.url());
    if (bootstrapStatuses.has(pathname)) {
      bootstrapStatuses.set(pathname, response.status());
    }
  });
  page.on('framenavigated', (frame) => {
    if (frame === page.mainFrame() && new URL(frame.url()).pathname.endsWith('/protocol/openid-connect/auth')) {
      reachedOidcAuthorization = true;
    }
  });

  // Set higher timeout for CI environments where network/SSO may be slower
  page.setDefaultTimeout(AUTH_TIMEOUT);

  try {
    // Disable cookie prompts before navigation
    await disableCookiePrompt(page);

    // Navigate to the application
    await page.goto(baseURL || '/', { waitUntil: 'load', timeout: NAVIGATION_TIMEOUT });

    // Perform login using shared package
    await login(page, user, password);

    // CRITICAL: Disable analytics for testing (insights-chrome specific)
    await page.evaluate(() => {
      localStorage.setItem('chrome:analytics:disable', 'true');
      localStorage.setItem('chrome:segment:disable', 'true');
    });

    // Save the authenticated state (including analytics flags)
    await context.storageState({ path: storageState as string });

    console.log('✓ Authentication state saved with analytics disabled');
  } catch (error) {
    const { protocol, origin, pathname } = new URL(page.url());
    console.error('Global setup browser state:', {
      lastUrl: protocol === 'https:' || protocol === 'http:' ? `${origin}${pathname}` : protocol,
      reachedOidcAuthorization,
      bootstrapStatuses: Object.fromEntries(bootstrapStatuses),
    });
    console.error('Global setup failed:', error);
    throw error;
  } finally {
    await context.close();
    await browser.close();
  }
}

export default globalSetup;
