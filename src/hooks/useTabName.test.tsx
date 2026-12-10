import { renderHook } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import useBreadcrumbsLinks from './useBreadcrumbsLinks';
import useTabName from './useTabName';

jest.unmock('react-intl');
jest.mock('./useBreadcrumbsLinks');

const root = { title: 'Red Hat Hybrid Cloud Console', href: '/' };
const bundle = { title: 'RHEL', href: '/insights' };
const parent = { title: 'Advisor', href: '/insights/advisor' };
const page = { title: 'Systems', href: '/insights/advisor/systems' };

afterEach(() => {
  document.title = '';
});

it('leaves the existing title alone until there is a page breadcrumb', () => {
  jest.mocked(useBreadcrumbsLinks).mockReturnValue([root, bundle]);
  document.title = 'Existing title';
  renderHook(useTabName, { wrapper: ({ children }) => <IntlProvider locale="en">{children}</IntlProvider> });
  expect(document.title).toBe('Existing title');
});

it('preserves the English title ordering for nested pages', () => {
  jest.mocked(useBreadcrumbsLinks).mockReturnValue([root, bundle, parent, page]);
  renderHook(useTabName, { wrapper: ({ children }) => <IntlProvider locale="en">{children}</IntlProvider> });
  expect(document.title).toBe('Systems - Advisor | RHEL');
});

it('lets the locale reorder the complete title', () => {
  jest.mocked(useBreadcrumbsLinks).mockReturnValue([root, bundle, page]);
  renderHook(useTabName, {
    wrapper: ({ children }) => (
      <IntlProvider locale="fr" messages={{ tabTitle: '{bundle} : {page}' }}>
        {children}
      </IntlProvider>
    ),
  });
  expect(document.title).toBe('RHEL : Systems');
});
