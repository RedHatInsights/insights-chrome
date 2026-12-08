import type { SearchItem } from './SearchTypes';
import { formatBundleTitle, hasBundleTitle } from './bundleTitle';

/**
 * Data attributes consumed by the Red Hat-wide Adobe tag manager (Site Search dashboard).
 * The tag manager reports clicks as eVar57 in the format `<linkType>~<category>~<text>`.
 * See RHCLOUD-52405 for the agreed tracking specification.
 */
export const SEARCH_ANALYTICS_LINK_TYPE = 'uiElement';
export const SEARCH_ANALYTICS_CATEGORY = 'search';
export const SEARCH_ANALYTICS_ICON_TEXT = 'search icon';
export const SEARCH_RESULT_CATEGORY_PREFIX = 'search result:';

/**
 * Used both as the toggle's accessibility label AND as the selector in `applySearchIconAnalytics`
 * (PF does not forward props to the toggle, so it is located by aria-label).
 * When translating this label (i18n), keep the toggle and the selector on the same value,
 * otherwise search icon tagging stops silently with no error.
 */
export const SEARCH_TOGGLE_ARIA_LABEL = 'Expandable search input toggle';

// HTML attribute names are case-insensitive; use lowercase so React passes it through without warnings.
export const ANALYTICS_LINK_TYPE_ATTR = 'data-analytics-linktype';
export const ANALYTICS_CATEGORY_ATTR = 'data-analytics-category';
export const ANALYTICS_TEXT_ATTR = 'data-analytics-text';

export type SearchAnalyticsAttributes = {
  [ANALYTICS_LINK_TYPE_ATTR]: string;
  [ANALYTICS_CATEGORY_ATTR]: string;
  [ANALYTICS_TEXT_ATTR]: string;
};

export const SEARCH_ICON_ANALYTICS_ATTRIBUTES: SearchAnalyticsAttributes = {
  [ANALYTICS_LINK_TYPE_ATTR]: SEARCH_ANALYTICS_LINK_TYPE,
  [ANALYTICS_CATEGORY_ATTR]: SEARCH_ANALYTICS_CATEGORY,
  [ANALYTICS_TEXT_ATTR]: SEARCH_ANALYTICS_ICON_TEXT,
};

/**
 * Search result titles contain highlight markup (<mark>) and escaped entities.
 * Convert them to plain text so analytics receive the visible link text.
 * DOMParser documents are inert: scripts do not run and resources are not loaded.
 */
export const toPlainText = (html: string): string => {
  if (!html) {
    return '';
  }
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim();
};

export const getSearchResultLinkText = (item: Pick<SearchItem, 'title' | 'bundleTitle'>): string => {
  const title = toPlainText(item.title);
  const bundleTitle = formatBundleTitle(item.bundleTitle);
  return hasBundleTitle(bundleTitle) ? `${title} | ${toPlainText(bundleTitle)}` : title;
};

export const getSearchResultAnalyticsAttributes = (term: string, item: Pick<SearchItem, 'title' | 'bundleTitle'>): SearchAnalyticsAttributes => ({
  [ANALYTICS_LINK_TYPE_ATTR]: SEARCH_ANALYTICS_LINK_TYPE,
  [ANALYTICS_CATEGORY_ATTR]: `${SEARCH_RESULT_CATEGORY_PREFIX} ${term.trim()}`,
  [ANALYTICS_TEXT_ATTR]: getSearchResultLinkText(item),
});

/**
 * PatternFly's expandable SearchInput does not forward props to its toggle button,
 * so the attributes are applied to the DOM node directly. They are only present while
 * the input is collapsed (search icon); when expanded the same toggle acts as a close button.
 */
export const applySearchIconAnalytics = (container: HTMLElement | null, isExpanded: boolean) => {
  const toggle = container?.querySelector<HTMLButtonElement>(`button[aria-label="${SEARCH_TOGGLE_ARIA_LABEL}"]`);
  if (!toggle) {
    return;
  }
  Object.entries(SEARCH_ICON_ANALYTICS_ATTRIBUTES).forEach(([name, value]) => {
    if (isExpanded) {
      toggle.removeAttribute(name);
    } else {
      toggle.setAttribute(name, value);
    }
  });
};
