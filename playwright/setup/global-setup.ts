import { chromium } from 'playwright';
import type { Frame, FullConfig } from '@playwright/test';
import type { Page } from 'playwright';
import { login } from '../helpers/auth';
import { AUTH_TIMEOUT, NAVIGATION_TIMEOUT } from './constants';

interface NetworkEvent {
  kind: 'request' | 'response' | 'requestfailed';
  url: string;
  method: string;
  resourceType: string;
  status?: number;
  statusText?: string;
  responseHeaders?: Record<string, string>;
  error?: string;
}

const DIAGNOSTIC_RESPONSE_HEADERS = new Set([
  'content-type',
  'server',
  'via',
  'www-authenticate',
  'x-cache',
  'x-rh-edge-cache-status',
  'x-rh-edge-reference-id',
  'x-rh-edge-request-id',
  'x-rh-insights-request-id',
  'x-request-id',
]);

function safeUrl(value: string): string {
  try {
    const url = new URL(value);
    return url.origin === 'null' ? `${url.protocol}${url.pathname}` : `${url.origin}${url.pathname}`;
  } catch {
    return '[unavailable]';
  }
}

function redactText(value: string): string {
  let text = value.replace(/\s+/g, ' ').trim();
  for (const secret of [process.env.E2E_USER, process.env.E2E_PASSWORD]) {
    if (secret) text = text.replaceAll(secret, '[redacted]');
  }
  return text
    .replace(/\bBearer\s+[A-Z0-9._~+/-]+=*/gi, 'Bearer [redacted]')
    .replace(/\beyJ[A-Z0-9_-]{10,}\.[A-Z0-9_-]+\.[A-Z0-9_-]+\b/gi, '[token]')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email]')
    .slice(0, 500);
}

async function summarizeFrame(frame: Frame) {
  const url = safeUrl(frame.url());
  try {
    const details = await frame.evaluate(() => {
      const isVisible = (element: Element) => {
        const style = window.getComputedStyle(element);
        return style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length > 0;
      };
      const text = (element: Element) => (element.textContent || '').replace(/\s+/g, ' ').trim();

      const headingsAndAlerts = Array.from(document.querySelectorAll('h1, h2, h3, [role="heading"], [role="alert"]'))
        .filter(isVisible)
        .map(text)
        .filter(Boolean)
        .slice(0, 12);
      const controls = Array.from(document.querySelectorAll('input, select, textarea'))
        .filter(isVisible)
        .map((element) => ({
          tag: element.tagName.toLowerCase(),
          type: element.getAttribute('type'),
          name: element.getAttribute('name'),
          label:
            element.getAttribute('aria-label') || element.closest('label')?.textContent?.replace(/\s+/g, ' ').trim() || element.getAttribute('placeholder'),
        }))
        .slice(0, 12);
      const buttons = Array.from(document.querySelectorAll('button, [role="button"], input[type="submit"]'))
        .filter(isVisible)
        .map((element) => element.getAttribute('aria-label') || text(element) || element.getAttribute('value'))
        .filter(Boolean)
        .slice(0, 12);

      return {
        title: document.title,
        visibleText: (document.body?.innerText || '').slice(0, 1500),
        headingsAndAlerts,
        controls,
        buttons,
      };
    });

    return {
      url: redactText(url),
      title: redactText(details.title),
      visibleText: redactText(details.visibleText),
      headingsAndAlerts: details.headingsAndAlerts.map(redactText),
      controls: details.controls.map((control) => ({
        ...control,
        name: control.name ? redactText(control.name) : null,
        label: control.label ? redactText(control.label) : null,
      })),
      buttons: details.buttons.map((button) => redactText(button || '')),
    };
  } catch {
    return { url, unavailable: true };
  }
}

async function logPageDiagnostics(page: Page, networkEvents: NetworkEvent[], browserProxyConfigured: boolean) {
  try {
    const frames = await Promise.all(page.frames().slice(0, 5).map(summarizeFrame));
    const proxyEnvironmentConfigured = ['HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'http_proxy', 'https_proxy', 'all_proxy'].some((name) =>
      Boolean(process.env[name])
    );
    const noProxy = process.env.NO_PROXY || process.env.no_proxy || '';
    console.error(
      'Global setup page diagnostics:',
      JSON.stringify(
        {
          proxy: {
            browserProxyConfigured,
            proxyEnvironmentConfigured,
            noProxyConfigured: Boolean(noProxy),
            noProxyEntryCount: noProxy.split(',').filter(Boolean).length,
          },
          networkEvents,
          frames,
        },
        null,
        2
      )
    );
  } catch {
    console.error('Global setup page diagnostics unavailable.');
  }
}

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
  const networkEvents: NetworkEvent[] = [];
  const recordNetworkEvent = (event: NetworkEvent) => {
    networkEvents.push(event);
    if (networkEvents.length > 50) networkEvents.shift();
  };
  const isBootstrapConfigRequest = (url: string) => /(?:sso-config-generated|fed-modules-generated|fed-modules)\.json/.test(url);
  page.on('request', (request) => {
    if (isBootstrapConfigRequest(request.url())) {
      recordNetworkEvent({
        kind: 'request',
        url: safeUrl(request.url()),
        method: request.method(),
        resourceType: request.resourceType(),
      });
    }
  });
  page.on('response', (response) => {
    const request = response.request();
    if (isBootstrapConfigRequest(response.url()) || request.resourceType() === 'document' || response.status() >= 400) {
      recordNetworkEvent({
        kind: 'response',
        url: safeUrl(response.url()),
        method: request.method(),
        resourceType: request.resourceType(),
        status: response.status(),
        statusText: response.statusText(),
        responseHeaders: Object.fromEntries(Object.entries(response.headers()).filter(([name]) => DIAGNOSTIC_RESPONSE_HEADERS.has(name.toLowerCase()))),
      });
    }
  });
  page.on('requestfailed', (request) => {
    if (!request.url().includes('consent.trustarc.com')) {
      recordNetworkEvent({
        kind: 'requestfailed',
        url: safeUrl(request.url()),
        method: request.method(),
        resourceType: request.resourceType(),
        error: redactText(request.failure()?.errorText || 'unknown'),
      });
    }
  });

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
    await logPageDiagnostics(page, networkEvents, Boolean(config.projects[0].use.proxy));
    throw error;
  } finally {
    await context.close();
    await browser.close();
  }
}

export default globalSetup;
