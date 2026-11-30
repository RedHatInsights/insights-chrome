import { chromium } from 'playwright';
import type { FullConfig } from '@playwright/test';
import { login } from '../helpers/auth';
import { AUTH_TIMEOUT, NAVIGATION_TIMEOUT } from './constants';

async function globalSetup(config: FullConfig) {
  // Infrastructure browser checks log in independently against their target environment.
  if (process.env.PLATFORM_INFRA_ENV) {
    return;
  }

  const { storageState, baseURL } = config.projects[0].use;

  if (!storageState || !process.env.E2E_USER) {
    return;
  }

  const browser = await chromium.launch();
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    baseURL: baseURL,
  });
  const page = await context.newPage();

  // Set higher timeout for CI environments where network/SSO may be slower
  page.setDefaultTimeout(AUTH_TIMEOUT);
  page.setDefaultNavigationTimeout(NAVIGATION_TIMEOUT);

  try {
    // Keep authentication routed through ../helpers/auth. Do not replace it
    // with the shared package's login: this wrapper handles Console SSO redirects
    // and authenticated landings, and disables analytics. Bypassing it has caused
    // global setup to time out while waiting for the SSO username field.
    await login(page);

    // Save the authenticated state (including analytics flags set by login).
    await context.storageState({ path: storageState as string });

    console.log('✓ Authentication state saved with analytics disabled');
  } catch (error) {
    console.error('Global setup failed:', error);
    throw error;
  } finally {
    await context.close();
    await browser.close();
  }
}

export default globalSetup;
