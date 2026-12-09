import {
  SEARCH_ICON_ANALYTICS_ATTRIBUTES,
  applySearchIconAnalytics,
  getSearchResultAnalyticsAttributes,
  getSearchResultLinkText,
  toPlainText,
} from './searchAnalytics';

describe('searchAnalytics', () => {
  describe('toPlainText', () => {
    it('should strip highlight markup and decode entities', () => {
      expect(toPlainText('<mark>Pack</mark>ages &amp; more')).toBe('Packages & more');
    });

    it('should collapse whitespace and trim', () => {
      expect(toPlainText('  Foo \n  <mark>bar</mark>  ')).toBe('Foo bar');
    });

    it('should handle empty strings', () => {
      expect(toPlainText('')).toBe('');
    });

    it('should not execute embedded scripts or handlers', () => {
      const xssWindow = window as unknown as { __searchAnalyticsXss?: jest.Mock };
      const handler = jest.fn();
      xssWindow.__searchAnalyticsXss = handler;
      try {
        expect(toPlainText('<img src=x onerror="window.__searchAnalyticsXss()">Safe')).toBe('Safe');
        expect(handler).not.toHaveBeenCalled();
      } finally {
        delete xssWindow.__searchAnalyticsXss;
      }
    });
  });

  describe('getSearchResultLinkText', () => {
    it('should join title and bundle title like the rendered result', () => {
      expect(getSearchResultLinkText({ title: '<mark>Pack</mark>ages', bundleTitle: 'RHEL' })).toBe('Packages | RHEL');
    });

    it('should strip square brackets from bundle titles', () => {
      expect(getSearchResultLinkText({ title: 'Packages', bundleTitle: '[RHEL]' })).toBe('Packages | RHEL');
    });

    it('should omit the separator when bundle title is blank', () => {
      expect(getSearchResultLinkText({ title: 'Packages', bundleTitle: '  ' })).toBe('Packages');
    });
  });

  describe('getSearchResultAnalyticsAttributes', () => {
    it('should build the attributes defined in the tracking spec', () => {
      expect(getSearchResultAnalyticsAttributes(' rhel ', { title: '<mark>Pack</mark>ages', bundleTitle: 'RHEL' })).toEqual({
        'data-analytics-linktype': 'uiElement',
        'data-analytics-category': 'search result: rhel',
        'data-analytics-text': 'Packages | RHEL',
      });
    });
  });

  describe('applySearchIconAnalytics', () => {
    const renderToggle = () => {
      const container = document.createElement('div');
      const inputGroup = document.createElement('div');
      inputGroup.className = 'pf-v6-c-input-group';
      const toggle = document.createElement('button');
      toggle.setAttribute('aria-expanded', 'false');
      inputGroup.appendChild(toggle);
      container.appendChild(inputGroup);
      return { container, toggle };
    };

    it('should add icon attributes when collapsed', () => {
      const { container, toggle } = renderToggle();
      applySearchIconAnalytics(container, false);
      Object.entries(SEARCH_ICON_ANALYTICS_ATTRIBUTES).forEach(([name, value]) => {
        expect(toggle.getAttribute(name)).toBe(value);
      });
      expect(toggle.getAttribute('data-analytics-linktype')).toBe('uiElement');
      expect(toggle.getAttribute('data-analytics-category')).toBe('search');
      expect(toggle.getAttribute('data-analytics-text')).toBe('search icon');
    });

    it('should remove icon attributes when expanded', () => {
      const { container, toggle } = renderToggle();
      applySearchIconAnalytics(container, false);
      applySearchIconAnalytics(container, true);
      Object.keys(SEARCH_ICON_ANALYTICS_ATTRIBUTES).forEach((name) => {
        expect(toggle.hasAttribute(name)).toBe(false);
      });
    });

    it('should locate the toggle regardless of its (translated) aria-label and ignore buttons outside the input group', () => {
      const { container, toggle } = renderToggle();
      toggle.setAttribute('aria-label', 'Umschalter für erweiterbare Sucheingabe');
      const menuButton = document.createElement('button');
      menuButton.setAttribute('aria-expanded', 'false');
      container.insertBefore(menuButton, container.firstChild);
      applySearchIconAnalytics(container, false);
      expect(toggle.getAttribute('data-analytics-text')).toBe('search icon');
      expect(menuButton.hasAttribute('data-analytics-text')).toBe(false);
    });

    it('should no-op without a container or toggle', () => {
      expect(() => applySearchIconAnalytics(null, false)).not.toThrow();
      expect(() => applySearchIconAnalytics(document.createElement('div'), false)).not.toThrow();
    });
  });
});
