import { chromium } from 'playwright';
import type { Frame, FullConfig, Request } from '@playwright/test';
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
  elapsedMs?: number;
  responseHeaders?: Record<string, string>;
  error?: string;
}

interface PendingBootstrapRequest {
  url: string;
  method: string;
  resourceType: string;
  startedAt: number;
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
    .replace(/https?:\/\/[^\s"'<>]+/g, (url) => safeUrl(url))
    .slice(0, 500);
}

function safeProxyAddress(value?: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.includes('://') ? value : `http://${value}`);
    return `${url.protocol}//${url.hostname}${url.port ? `:${url.port}` : ''}`;
  } catch {
    return '[configured]';
  }
}

function noProxyMatches(noProxy: string, hostname: string): boolean {
  const target = hostname.toLowerCase();
  return noProxy.split(',').some((rawEntry) => {
    const entry = rawEntry
      .trim()
      .toLowerCase()
      .replace(/^\*?\./, '')
      .replace(/:\d+$/, '');
    return entry === '*' || target === entry || target.endsWith(`.${entry}`);
  });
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

async function logPageDiagnostics(
  page: Page,
  networkEvents: NetworkEvent[],
  pendingBootstrapRequests: Map<Request, PendingBootstrapRequest>,
  browserConsoleErrors: string[],
  browserPageErrors: string[],
  browserProxyConfigured: boolean
) {
  try {
    const frames = await Promise.all(page.frames().slice(0, 5).map(summarizeFrame));
    const noProxy = process.env.NO_PROXY || process.env.no_proxy || '';
    const proxyEnvironment = {
      http: safeProxyAddress(process.env.HTTP_PROXY || process.env.http_proxy),
      https: safeProxyAddress(process.env.HTTPS_PROXY || process.env.https_proxy),
      all: safeProxyAddress(process.env.ALL_PROXY || process.env.all_proxy),
    };
    console.error(
      'Global setup page diagnostics:',
      JSON.stringify(
        {
          runtime: {
            node: process.version,
            platform: `${process.platform}/${process.arch}`,
            browser: page.context().browser()?.version() || '[unavailable]',
          },
          environment: {
            ci: Boolean(process.env.CI),
            konfluxRun: Boolean(process.env.KONFLUX_RUN),
            nodeTlsVerificationDisabled: process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0',
            playwrightProxyConfigured: browserProxyConfigured,
            globalSetupExplicitBrowserProxyApplied: false,
            proxyEnvironment,
            noProxy: {
              configured: Boolean(noProxy),
              entryCount: noProxy.split(',').filter(Boolean).length,
              bypassesStageFoo: noProxyMatches(noProxy, 'stage.foo.redhat.com'),
              bypassesConsoleStage: noProxyMatches(noProxy, 'console.stage.redhat.com'),
            },
          },
          networkEvents,
          pendingBootstrapRequests: Array.from(pendingBootstrapRequests.values()).map(({ startedAt, ...request }) => ({
            ...request,
            elapsedMs: Date.now() - startedAt,
          })),
          browserConsoleErrors,
          browserPageErrors,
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
    if (networkEvents.length > 100) networkEvents.shift();
  };
  const isBootstrapConfigRequest = (url: string) => /(?:sso-config-generated|fed-modules-generated|fed-modules)\.json/.test(url);
  const requestStartTimes = new WeakMap<Request, number>();
  const pendingBootstrapRequests = new Map<Request, PendingBootstrapRequest>();
  const browserConsoleErrors: string[] = [];
  const browserPageErrors: string[] = [];
  const recordBrowserError = (errors: string[], message: string) => {
    errors.push(redactText(message));
    if (errors.length > 20) errors.shift();
  };
  page.on('console', (message) => {
    if (message.type() === 'error') recordBrowserError(browserConsoleErrors, message.text());
  });
  page.on('pageerror', (error) => recordBrowserError(browserPageErrors, error.message));
  page.on('request', (request) => {
    const startedAt = Date.now();
    requestStartTimes.set(request, startedAt);
    if (isBootstrapConfigRequest(request.url())) {
      const pending = {
        url: safeUrl(request.url()),
        method: request.method(),
        resourceType: request.resourceType(),
        startedAt,
      };
      pendingBootstrapRequests.set(request, pending);
      recordNetworkEvent({
        kind: 'request',
        url: pending.url,
        method: pending.method,
        resourceType: pending.resourceType,
      });
    }
  });
  page.on('response', (response) => {
    const request = response.request();
    if (isBootstrapConfigRequest(response.url()) || request.resourceType() === 'document' || response.status() >= 400) {
      const startedAt = requestStartTimes.get(request);
      recordNetworkEvent({
        kind: 'response',
        url: safeUrl(response.url()),
        method: request.method(),
        resourceType: request.resourceType(),
        status: response.status(),
        statusText: response.statusText(),
        ...(startedAt !== undefined && { elapsedMs: Date.now() - startedAt }),
        responseHeaders: Object.fromEntries(Object.entries(response.headers()).filter(([name]) => DIAGNOSTIC_RESPONSE_HEADERS.has(name.toLowerCase()))),
      });
    }
    pendingBootstrapRequests.delete(request);
  });
  page.on('requestfailed', (request) => {
    pendingBootstrapRequests.delete(request);
    if (!request.url().includes('consent.trustarc.com')) {
      const startedAt = requestStartTimes.get(request);
      recordNetworkEvent({
        kind: 'requestfailed',
        url: safeUrl(request.url()),
        method: request.method(),
        resourceType: request.resourceType(),
        ...(startedAt !== undefined && { elapsedMs: Date.now() - startedAt }),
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
    await logPageDiagnostics(page, networkEvents, pendingBootstrapRequests, browserConsoleErrors, browserPageErrors, Boolean(config.projects[0].use.proxy));
    throw error;
  } finally {
    await context.close();
    await browser.close();
  }
}

export default globalSetup;
