import { PropsWithChildren, createElement } from 'react';
import { renderHook } from '@testing-library/react';
import { IntlProvider, createIntl } from 'react-intl';
import useBundle, { bundleMapping, getBundleData, getBundleDisplayTitle, getUrl, isAnsible } from './useBundle';

jest.unmock('react-intl');

const renderBundle = () =>
  renderHook(useBundle, {
    wrapper: ({ children }: PropsWithChildren) => createElement(IntlProvider, { locale: 'en' }, children),
  });

describe('useBundle', () => {
  describe('isAnsible', () => {
    it('returns 1 when sections include both ansible and insights', () => {
      expect(isAnsible(['', 'ansible', 'insights', 'foo'])).toBe(1);
    });

    it('returns 0 when sections include only ansible', () => {
      expect(isAnsible(['', 'ansible', 'foo'])).toBe(0);
    });

    it('returns 0 when sections include only insights', () => {
      expect(isAnsible(['', 'insights', 'foo'])).toBe(0);
    });

    it('returns 0 when sections include neither', () => {
      expect(isAnsible(['', 'openshift', 'foo'])).toBe(0);
    });
  });

  describe('getUrl', () => {
    it('returns landing for root path', () => {
      expect(getUrl('bundle', '/')).toBe('landing');
    });

    it('returns bundle id from first path segment', () => {
      expect(getUrl('bundle', '/openshift/overview')).toBe('openshift');
    });

    it('returns app id from second path segment for non-bundle type', () => {
      expect(getUrl(undefined, '/openshift/overview')).toBe('overview');
    });

    it('returns support bundle id for /support paths', () => {
      expect(getUrl('bundle', '/support/cases')).toBe('support');
    });

    it('returns app id within support bundle', () => {
      expect(getUrl(undefined, '/support/cases')).toBe('cases');
    });

    it('returns insights bundle id', () => {
      expect(getUrl('bundle', '/insights/dashboard')).toBe('insights');
    });

    it('handles ansible/insights path offset', () => {
      expect(getUrl(undefined, '/ansible/insights/advisor')).toBe('advisor');
    });

    it('returns settings bundle id', () => {
      expect(getUrl('bundle', '/settings/rbac')).toBe('settings');
    });

    it('returns lightwell bundle id', () => {
      expect(getUrl('bundle', '/lightwell/repositories')).toBe('lightwell');
    });
  });

  describe('bundleMapping', () => {
    it('contains support bundle', () => {
      expect(bundleMapping['support']).toBe('Support');
    });

    it('contains all expected bundles', () => {
      const expectedBundles = [
        'application-services',
        'openshift',
        'ansible',
        'insights',
        'settings',
        'landing',
        'allservices',
        'iam',
        'internal',
        'quay',
        'subscriptions',
        'docs',
        'user-preferences',
        'lightwell',
        'support',
      ];
      expectedBundles.forEach((bundle) => {
        expect(bundleMapping).toHaveProperty(bundle);
      });
    });

    it('maps support to Support display name', () => {
      expect(bundleMapping.support).toBe('Support');
    });

    it('preserves existing bundle mappings', () => {
      expect(bundleMapping.openshift).toBe('OpenShift');
      expect(bundleMapping.ansible).toBe('Ansible Automation Platform');
      expect(bundleMapping.insights).toBe('RHEL');
      expect(bundleMapping.settings).toBe('Settings');
      expect(bundleMapping.landing).toBe('Home');
      expect(bundleMapping.lightwell).toBe('Lightwell');
    });
  });

  it('localizes a display label without changing the Chrome API bundle data', () => {
    const intl = createIntl({ locale: 'fr', messages: { supportBundleName: 'Assistance' } });
    expect(getBundleDisplayTitle('support', intl.formatMessage)).toBe('Assistance');
    expect(getBundleDisplayTitle('unknown-bundle', intl.formatMessage)).toBeUndefined();
    expect(bundleMapping.support).toBe('Support');

    jsdomReconfigure({ url: 'https://localhost/support/cases' });
    try {
      const { result } = renderHook(useBundle, {
        wrapper: ({ children }: PropsWithChildren) => createElement(IntlProvider, { locale: 'fr', messages: { supportBundleName: 'Assistance' } }, children),
      });
      expect(result.current).toEqual({ bundleId: 'support', bundleTitle: 'Assistance' });
      expect(getBundleData()).toEqual({ bundleId: 'support', bundleTitle: 'Support' });
    } finally {
      jsdomReset();
    }
  });

  describe('useBundle hook', () => {
    it('returns bundleId and bundleTitle based on window.location.pathname', () => {
      // getUrl defaults to window.location.pathname which is '/' in jsdom
      const { result } = renderBundle();
      expect(result.current.bundleId).toBe('landing');
      expect(result.current.bundleTitle).toBe('Home');
    });

    it('resolves support bundle from pathname', () => {
      jsdomReconfigure({ url: 'https://localhost/support/cases' });
      const { result } = renderBundle();
      expect(result.current.bundleId).toBe('support');
      expect(result.current.bundleTitle).toBe('Support');
      jsdomReset();
    });

    it('resolves openshift bundle via getUrl', () => {
      const bundleId = getUrl('bundle', '/openshift/overview');
      expect(bundleId).toBe('openshift');
      expect(bundleMapping[bundleId]).toBe('OpenShift');
    });

    it('falls back to bundleId when mapping not found', () => {
      jsdomReconfigure({ url: 'https://localhost/unknown-bundle/page' });
      const { result } = renderBundle();
      expect(result.current.bundleId).toBe('unknown-bundle');
      expect(result.current.bundleTitle).toBe('unknown-bundle');
      jsdomReset();
    });
  });

  describe('getBundleData (chrome.getBundleData API)', () => {
    // Tenants call chrome.getBundleData() from effects and callbacks, outside
    // a component render, so it must not use React hooks.
    it('works when called outside a React render', () => {
      expect(() => getBundleData()).not.toThrow();
      expect(getBundleData()).toEqual({ bundleId: 'landing', bundleTitle: 'Home' });
    });

    it('localizes the bundle title from the given messages', () => {
      jsdomReconfigure({ url: 'https://localhost/iam/user-access' });
      expect(getBundleData({ 'bundle.iam.title': 'Gestion des identités et des accès' })).toEqual({
        bundleId: 'iam',
        bundleTitle: 'Gestion des identités et des accès',
      });
      jsdomReset();
    });
  });

  describe('getAvailableBundles integration', () => {
    it('bundleMapping includes support for getAvailableBundles consumers', () => {
      const availableBundles = Object.entries(bundleMapping).map(([key, value]) => ({ id: key, title: value }));
      const supportBundle = availableBundles.find((b) => b.id === 'support');
      expect(supportBundle).toBeDefined();
      expect(supportBundle?.title).toBe('Support');
    });
  });
});
