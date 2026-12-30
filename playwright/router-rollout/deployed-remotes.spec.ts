import { createHash, randomUUID } from 'node:crypto';
import type { Page } from '@playwright/test';
import { expect, test as base } from '../setup/test-setup';
import { type Asset, type Run, normalizePathname } from './matrix';
import { NotificationsDrawer } from '../pages/notifications-drawer';

const test = base.extend<{ rollout: Run }>({
  rollout: async ({ page, baseURL }, use, testInfo) => {
    if (!baseURL) throw new Error('Missing base URL for rollout qualification');
    const origin = new URL(baseURL).origin;
    let preferenceWrites = 0;
    await page.route(
      (url) => url.origin === origin && /^\/api\/chrome-service\/v1\/user\/(update-ui-preview|mark-preview-seen)\/?$/.test(url.pathname),
      async (route) => {
        if (route.request().method() === 'GET') return route.continue();
        preferenceWrites++;
        return route.abort();
      }
    );
    await use(testInfo.project.metadata as Run);
    expect(preferenceWrites, 'The gate must not attempt to save the persona’s preview settings').toBe(0);
  },
});

function observeAssets(page: Page, baseURL: string | undefined, ...assets: Asset[]) {
  if (!baseURL) throw new Error('Missing Playwright base URL for the router qualification run');
  const origin = new URL(baseURL).origin;
  const seen = new Map<string, Promise<{ sha256: string } | { readError: string }>[]>(assets.map((asset) => [asset.path, []]));
  page.on('response', (response) => {
    const url = new URL(response.url());
    const responses = seen.get(url.pathname);
    if (url.origin !== origin || !response.ok() || response.request().resourceType() !== 'script' || !responses) return;
    // Read while the response is available and retain every request for this path.
    responses.push(
      response.body().then(
        (body) => ({ sha256: createHash('sha256').update(body).digest('hex') }),
        () => ({ readError: 'The browser did not expose the script response bytes.' })
      )
    );
  });
  return async () => {
    await Promise.all(
      assets.map((asset) => expect.poll(() => seen.get(asset.path)?.length ?? 0, { message: `Expected the browser to load ${asset.path}` }).toBeGreaterThan(0))
    );
    for (const asset of assets) {
      for (const response of seen.get(asset.path) ?? []) {
        expect(await response, `Loaded bytes for ${asset.path}`).toEqual({ sha256: asset.sha256 });
      }
    }
  };
}

function expectPath(page: Page, expected: string, baseURL: string | undefined) {
  if (!baseURL) throw new Error('Missing base URL for rollout qualification');
  const origin = new URL(baseURL).origin;
  return expect
    .poll(() => {
      const { origin: currentOrigin, pathname } = new URL(page.url());
      return { origin: currentOrigin, pathname: normalizePathname(pathname) };
    })
    .toEqual({ origin, pathname: normalizePathname(expected) });
}

async function openInMode(page: Page, target: string, baseURL: string | undefined, channel: Run['channel']) {
  if (!baseURL) throw new Error('Missing Playwright base URL for the router qualification run');
  const origin = new URL(baseURL).origin;
  const preview = channel === 'preview';
  const [personalization] = await Promise.all([
    page.waitForResponse((response) => {
      const url = new URL(response.url());
      return url.origin === origin && url.pathname === '/api/chrome-service/v1/user' && response.request().method() === 'GET';
    }),
    page.goto(target),
  ]);
  expect(personalization.status(), 'Chrome personalization must load without a fallback').toBe(200);
  const settings = await personalization.json().catch(() => null);
  const savedPreview = typeof settings?.data?.uiPreview === 'boolean' ? settings.data.uiPreview : null;
  expect(savedPreview, 'Use an approved authenticated persona already configured for this mode').toBe(preview);
  await expect
    .poll(() => page.evaluate(() => window.insights?.chrome?.isBeta?.() ?? null), { message: 'The running Chrome shell must activate the requested mode' })
    .toBe(preview);
  await expectPath(page, new URL(target, origin).pathname, baseURL);
}

async function markDocument(page: Page) {
  const marker = `router-rollout-${randomUUID()}`;
  await page.evaluate((key) => Reflect.set(document, key, true), marker);
  return async () => expect(await page.evaluate((key) => Reflect.get(document, key), marker), 'Expected navigation without a document reload').toBe(true);
}

test('RBAC Roles → Members supports Back and canceling Add member without saving', async ({ page, baseURL, rollout }) => {
  const verify = observeAssets(page, baseURL, rollout.asset, rollout.rbac.asset);
  const { groupPath } = rollout.rbac;
  await openInMode(page, `${groupPath}/roles`, baseURL, rollout.channel);
  const roles = page.getByRole('tab', { name: 'Roles', exact: true });
  const rolesGrid = page.getByRole('grid', { name: 'Roles', exact: true });
  const roleRowAction = rolesGrid.getByRole('button', { name: /^Actions for role / }).first();
  // TableView's loading skeleton also has the same named grid.
  await expect(roleRowAction).toBeVisible();
  await expect(roles).toHaveAttribute('aria-selected', 'true');
  await expectPath(page, `${groupPath}/roles`, baseURL);
  const sameDocument = await markDocument(page);
  const membersGrid = page.getByRole('grid', { name: 'Group members table', exact: true });
  const memberRowAction = membersGrid.getByRole('button', { name: /^Actions for / }).first();
  const openMembers = async () => {
    await page.getByRole('tab', { name: 'Members', exact: true }).click();
    await expectPath(page, `${groupPath}/members`, baseURL);
    await expect(memberRowAction).toBeVisible();
    await expect(rolesGrid).toBeHidden();
    await sameDocument();
  };
  await openMembers();
  await page.goBack();
  await expectPath(page, `${groupPath}/roles`, baseURL);
  await expect(roles).toHaveAttribute('aria-selected', 'true');
  await expect(membersGrid).toBeHidden();
  await expect(roleRowAction).toBeVisible();
  await sameDocument();

  // The modal and its cancellation both push entries. They would change the
  // destination of Back, so check the modal journey after the tab's history.
  await openMembers();
  await page.getByRole('button', { name: 'Add member', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expectPath(page, `${groupPath}/members`, baseURL);
  await expect(dialog).toBeHidden();
  await expect(memberRowAction).toBeVisible();
  await sameDocument();
  await verify();
});

test('the Notifications drawer cold-loads and its preference link opens the destination view', async ({ page, baseURL, rollout }) => {
  const { notifications } = rollout;
  const verify = observeAssets(page, baseURL, rollout.asset, notifications.asset, notifications.preferencesAsset);
  await openInMode(page, notifications.start, baseURL, rollout.channel);
  const drawer = new NotificationsDrawer(page);
  await drawer.open();
  await drawer.assertEmptyState();
  await expectPath(page, notifications.start, baseURL);
  const sameDocument = await markDocument(page);
  await drawer.clickEmptyStateLink(/notification preferences/i);
  await expectPath(page, notifications.preferencesPath, baseURL);
  await expect(page.getByRole('heading', { name: notifications.preferencesHeading, exact: true })).toBeVisible();
  await sameDocument();
  await verify();
});

test('Vulnerability preserves the CVE query, navigates in-document, and renders a cold deep link', async ({ page, baseURL, rollout }) => {
  const remote = rollout.vulnerability;
  const verify = observeAssets(page, baseURL, rollout.asset, remote.asset);
  await openInMode(page, remote.start, baseURL, rollout.channel);
  const link = page.getByRole('link', { name: remote.linkName, exact: true });
  await expect(link).toBeVisible();
  const startURL = page.url();
  const sameDocument = await markDocument(page);
  const assertDetail = async () => {
    await expectPath(page, remote.destination, baseURL);
    for (const [key, value] of Object.entries(remote.destinationQuery)) {
      await expect
        .poll(() => new URL(page.url()).searchParams.getAll(key), { message: `Preserve CVE detail query parameter ${key} exactly once` })
        .toEqual([value]);
    }
    await expect(page.getByRole('heading', { name: remote.destinationHeading, exact: true })).toBeVisible();
    // Vulnerability can show the CVE heading even when the detail request failed.
    await expect(page.getByText(remote.detailText, { exact: true })).toBeVisible();
  };
  await link.click();
  await assertDetail();
  await sameDocument();
  const detailURL = page.url();
  await page.goBack();
  await expect(page).toHaveURL(startURL);
  await expect(link).toBeVisible();
  await sameDocument();
  await verify();

  // A reload alone is not a replacement for the history checks above. This
  // verifies a fresh document started at the bookmarked detail instead.
  const verifyDeepLink = observeAssets(page, baseURL, rollout.asset, remote.asset);
  await openInMode(page, detailURL, baseURL, rollout.channel);
  await assertDetail();
  await verifyDeepLink();
});

test('the unchanged v7-built remote navigates and supports Back on this host', async ({ page, baseURL, rollout }) => {
  const remote = rollout.v7BuiltRemote;
  const verify = observeAssets(page, baseURL, rollout.asset, remote.asset);
  await openInMode(page, remote.start, baseURL, rollout.channel);
  const link = page.getByRole('link', { name: remote.linkName, exact: true });
  await expect(link).toBeVisible();
  const startURL = page.url();
  const sameDocument = await markDocument(page);
  await link.click();
  await expectPath(page, remote.destination, baseURL);
  await expect(page.getByRole('heading', { name: remote.destinationHeading, exact: true })).toBeVisible();
  await sameDocument();
  await page.goBack();
  await expect(page).toHaveURL(startURL);
  await expect(link).toBeVisible();
  await sameDocument();
  await verify();
});
