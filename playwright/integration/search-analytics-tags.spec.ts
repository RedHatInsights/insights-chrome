import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../setup/test-setup';
import { ChromeSearch } from '../pages/chrome-search';
import { SEARCH_TIMEOUT, UI_VISIBILITY_TIMEOUT } from '../setup/constants';

/**
 * Test: Search analytics data attributes (RHCLOUD-52405)
 *
 * The Red Hat-wide Adobe tag manager reads `data-analytics-*` attributes from the
 * search icon and search result links for the Site Search dashboard.
 *
 * Both search index sources are replaced with a fixture so the internal and external
 * results are deterministic and do not depend on what the environment's index contains.
 */

const QUERY = 'zephyr';

const INTERNAL_ENTRY = {
  id: 'analytics-fixture-internal',
  title: 'Zephyr Inventory',
  // legacy index bundle titles are wrapped in square brackets; they must be stripped
  bundleTitle: '[Insights]',
  href: '/insights/zephyr-inventory',
  expectedText: 'Zephyr Inventory | Insights',
};

const EXTERNAL_ENTRY = {
  id: 'analytics-fixture-external',
  title: 'Zephyr Documentation',
  href: 'https://docs.example.com/zephyr',
  // external results use the URL hostname as their bundle title
  expectedText: 'Zephyr Documentation | docs.example.com',
};

const legacySearchIndex = [
  {
    id: INTERNAL_ENTRY.id,
    title: [INTERNAL_ENTRY.title],
    bundle: ['insights'],
    bundleTitle: [INTERNAL_ENTRY.bundleTitle],
    uri: `https://console.redhat.com${INTERNAL_ENTRY.href}`,
    relative_uri: INTERNAL_ENTRY.href,
    poc_description_t: 'Analytics fixture internal result',
    alt_title: [],
    permissions: [],
  },
];

const generatedSearchIndex = [
  {
    id: EXTERNAL_ENTRY.id,
    title: EXTERNAL_ENTRY.title,
    href: EXTERNAL_ENTRY.href,
    description: 'Analytics fixture external result',
  },
];

const SEARCH_ICON_ATTRIBUTES = {
  'data-analytics-linktype': 'uiElement',
  'data-analytics-category': 'search',
  'data-analytics-text': 'search icon',
};

const routeSearchIndexFixture = async (page: Page) => {
  await page.route('**/search/search-index.json*', (route) => route.fulfill({ json: legacySearchIndex }));
  await page.route('**/api/chrome-service/v1/static/search-index-generated.json*', (route) => route.fulfill({ json: generatedSearchIndex }));
};

const expectSearchIconTags = async (toggle: Locator) => {
  for (const [name, value] of Object.entries(SEARCH_ICON_ATTRIBUTES)) {
    await expect(toggle).toHaveAttribute(name, value, { timeout: UI_VISIBILITY_TIMEOUT });
  }
};

/**
 * Builds the link text the way a user sees it: visible title + visible bundle title.
 * Reading it from the rendered DOM ensures highlight markup and brackets are not reported.
 */
const getVisibleLinkText = async (link: Locator) => {
  const title = (await link.locator('span.chr-c-search-title').innerText()).trim();
  const bundleTitle = (await link.locator('small.chr-c-search-title > span').last().innerText()).trim();
  return `${title} | ${bundleTitle}`;
};

const expectResultLinkTags = async (link: Locator, expectedText: string) => {
  await expect(link).toHaveAttribute('data-analytics-linktype', 'uiElement');
  await expect(link).toHaveAttribute('data-analytics-category', `search result: ${QUERY}`);
  await expect(link).toHaveAttribute('data-analytics-text', expectedText);
  expect(await getVisibleLinkText(link)).toBe(expectedText);
};

test.describe('Search analytics tags', () => {
  test.beforeEach(async ({ page }) => {
    await routeSearchIndexFixture(page);
    await page.goto('/');
    await page.waitForLoadState('load');
  });

  test('tags the search icon and search result links for the Site Search dashboard', async ({ page }) => {
    const search = new ChromeSearch(page);

    await test.step('collapsed search toggle is tagged as the search icon', async () => {
      await expect(search.searchToggle).toBeVisible({ timeout: UI_VISIBILITY_TIMEOUT });
      await expect(search.searchToggle).toHaveAttribute('aria-expanded', 'false');
      await expectSearchIconTags(search.searchToggle);
    });

    await test.step('expanded toggle acts as a close button and is not tagged', async () => {
      await search.open();
      await expect(search.searchToggle).toHaveAttribute('aria-expanded', 'true');
      for (const name of Object.keys(SEARCH_ICON_ATTRIBUTES)) {
        await expect(search.searchToggle).not.toHaveAttribute(name);
      }
    });

    // PF MenuGroup renders an unnamed <section>; scope each result group by its heading
    const resultGroup = (heading: RegExp) => search.searchMenu.locator('section', { has: page.getByRole('heading', { name: heading }) });
    const internalLink = resultGroup(/^Top \d+ results$/).getByRole('menuitem', { name: new RegExp(INTERNAL_ENTRY.title) });
    const externalLink = resultGroup(/^External resources$/).getByRole('menuitem', { name: new RegExp(EXTERNAL_ENTRY.title) });

    await test.step('search returns the fixture results', async () => {
      await search.search(QUERY);
      await expect(internalLink).toBeVisible({ timeout: SEARCH_TIMEOUT });
      await expect(externalLink).toBeVisible({ timeout: SEARCH_TIMEOUT });
      // only the fixture entries are indexed (the feedback footer menuitems are outside these groups)
      await expect(resultGroup(/^(Top \d+ results|External resources)$/).getByRole('menuitem')).toHaveCount(2);
    });

    await test.step('internal result link is tagged with the query and its visible text', async () => {
      await expect(internalLink).toHaveAttribute('href', INTERNAL_ENTRY.href);
      // the rendered title is highlighted; the analytics text must not contain the markup
      await expect(internalLink.locator('span.chr-c-search-title mark')).toHaveCount(1);
      await expectResultLinkTags(internalLink, INTERNAL_ENTRY.expectedText);
    });

    await test.step('external result link is tagged with the query and its visible text', async () => {
      await expect(externalLink).toHaveAttribute('href', EXTERNAL_ENTRY.href);
      await expectResultLinkTags(externalLink, EXTERNAL_ENTRY.expectedText);
    });

    await test.step('collapsing search re-tags the toggle as the search icon', async () => {
      await search.searchToggle.click();
      await expect(search.searchToggle).toHaveAttribute('aria-expanded', 'false');
      await expectSearchIconTags(search.searchToggle);
    });
  });
});
