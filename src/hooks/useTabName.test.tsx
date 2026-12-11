import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { Provider, createStore } from 'jotai';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import useBreadcrumbsLinks from './useBreadcrumbsLinks';
import useTabName from './useTabName';
import { activeModuleAtom } from '../state/atoms/activeModuleAtom';
import { chromeModulesAtom } from '../state/atoms/chromeModuleAtom';
import { feoLocalizationEnabledAtom, feoMessagesAtom } from '../state/atoms/feoLocaleAtom';
import { languageAtom } from '../state/atoms/languageAtom';
import { navigationAtom } from '../state/atoms/navigationAtom';
import { tenantDocumentTitleAtom } from '../state/atoms/pageAtom';
import { updateDocumentTitle } from '../utils/common';
import messages from '../../testdata/feo-localization/messages.fr.json';
import locales from '../../testdata/feo-localization/locales.json';

jest.unmock('react-intl');
jest.mock('./useBreadcrumbsLinks', () => ({ __esModule: true, default: jest.fn(jest.requireActual('./useBreadcrumbsLinks').default) }));

const root = { title: 'Red Hat Hybrid Cloud Console', href: '/' };
const bundle = { title: 'RHEL', href: '/insights' };
const parent = { title: 'Advisor', href: '/insights/advisor' };
const page = { title: 'Systems', href: '/insights/advisor/systems' };

const mockBreadcrumbs = jest.mocked(useBreadcrumbsLinks);

afterEach(() => {
  mockBreadcrumbs.mockReset().mockImplementation(jest.requireActual('./useBreadcrumbsLinks').default);
  jest.restoreAllMocks();
  jsdomReset();
  document.title = '';
});

it('leaves the existing title alone until there is a page breadcrumb', () => {
  mockBreadcrumbs.mockReturnValue([root, bundle]);
  document.title = 'Existing title';
  renderHook(useTabName, { wrapper: ({ children }) => <IntlProvider locale="en">{children}</IntlProvider> });
  expect(document.title).toBe('Existing title');
});

it('preserves the English title ordering for nested pages', () => {
  mockBreadcrumbs.mockReturnValue([root, bundle, parent, page]);
  renderHook(useTabName, { wrapper: ({ children }) => <IntlProvider locale="en">{children}</IntlProvider> });
  expect(document.title).toBe('Systems - Advisor | RHEL');
});

it('lets the locale reorder the complete title', () => {
  mockBreadcrumbs.mockReturnValue([root, bundle, page]);
  renderHook(useTabName, {
    wrapper: ({ children }) => (
      <IntlProvider locale="fr" messages={{ tabTitle: '{bundle} : {page}' }}>
        {children}
      </IntlProvider>
    ),
  });
  expect(document.title).toBe('RHEL : Systems');
});

it.each([
  { hasBreadcrumbs: true, translatedTitle: 'Accès utilisateur' },
  { hasBreadcrumbs: true, translatedTitle: '鍵' },
  { hasBreadcrumbs: false, translatedTitle: 'Accès utilisateur' },
])(
  'updates existing module title ($translatedTitle, breadcrumbs: $hasBreadcrumbs), preserving English behavior',
  async ({ hasBreadcrumbs, translatedTitle }) => {
    document.title = 'Existing title';
    const catalog = { ...messages, 'module.rbac.defaultDocumentTitle': translatedTitle };
    jest.spyOn(axios, 'get').mockImplementation(async (url) => ({ data: String(url).endsWith('locales.json') ? locales : catalog }));
    const pathname = '/iam/user-access';
    jsdomReconfigure({ url: `https://localhost${pathname}` });
    const store = createStore();
    store.set(activeModuleAtom, 'rbac');
    store.set(chromeModulesAtom, { rbac: { manifestLocation: '/rbac.json', defaultDocumentTitle: 'User Access' } });
    store.set(feoLocalizationEnabledAtom, true);
    if (hasBreadcrumbs) {
      store.set(navigationAtom, { iam: { sortedLinks: [], navItems: [{ title: 'User Access', href: pathname, active: true }] } });
    }
    renderHook(useTabName, {
      wrapper: ({ children }) => (
        <Provider store={store}>
          <IntlProvider locale="en">
            <MemoryRouter initialEntries={[pathname]}>{children}</MemoryRouter>
          </IntlProvider>
        </Provider>
      ),
    });
    await waitFor(() => expect(document.title).toBe(hasBreadcrumbs ? 'User Access | Identity & Access Management' : 'Existing title'));
    act(() => store.set(languageAtom, 'fr'));
    await waitFor(() => expect(document.title).toBe(hasBreadcrumbs ? `${translatedTitle} | Gestion des identités et des accès` : 'Existing title'));
    expect(window.location.pathname).toBe(pathname);
    expect(store.get(chromeModulesAtom).rbac.defaultDocumentTitle).toBe('User Access');
    act(() => store.set(languageAtom, 'en'));
    await waitFor(() => expect(document.title).toBe(hasBreadcrumbs ? 'User Access | Identity & Access Management' : 'Existing title'));
  }
);

it.each([false, true])('preserves a tenant title through a late catalog and navigation update (noSuffix: %s)', async (noSuffix) => {
  jest.spyOn(axios, 'get').mockImplementation(async (url) => ({ data: String(url).endsWith('locales.json') ? locales : messages }));
  const pathname = '/iam/user-access/users';
  const userLink = { title: 'Users', i18nKey: 'nav.rbac.iam.user-access.users', href: pathname, active: true };
  jsdomReconfigure({ url: `https://localhost${pathname}` });
  const store = createStore();
  store.set(feoLocalizationEnabledAtom, true);
  store.set(navigationAtom, { iam: { sortedLinks: [], navItems: [userLink] } });
  renderHook(useTabName, {
    wrapper: ({ children }) => (
      <Provider store={store}>
        <IntlProvider locale="en">
          <MemoryRouter initialEntries={[pathname]}>{children}</MemoryRouter>
        </IntlProvider>
      </Provider>
    ),
  });
  expect(document.title).toBe('Users | Identity & Access Management');

  const title = 'Tenant user settings';
  act(() => {
    store.set(tenantDocumentTitleAtom, { pathname, title, noSuffix });
    updateDocumentTitle(title, noSuffix);
  });
  expect(document.title).toBe(noSuffix ? title : `${title} | Identity & Access Management`);

  act(() => store.set(languageAtom, 'fr'));
  const localizedTitle = noSuffix ? title : `${title} | Gestion des identités et des accès`;
  await waitFor(() => {
    expect(store.get(feoMessagesAtom)).toEqual(messages);
    expect(document.title).toBe(localizedTitle);
  });

  act(() => store.set(navigationAtom, { iam: { sortedLinks: [], navItems: [{ ...userLink, i18nKey: undefined, title: 'User accounts' }] } }));
  expect(document.title).toBe(localizedTitle);
});

it('restores the shell title on a different pathname even when breadcrumbs have not changed', () => {
  mockBreadcrumbs.mockReturnValue([root, bundle, parent, page]);
  jsdomReconfigure({ url: `https://localhost${page.href}` });
  const store = createStore();
  const { rerender } = renderHook(useTabName, {
    wrapper: ({ children }) => (
      <Provider store={store}>
        <IntlProvider locale="en">{children}</IntlProvider>
      </Provider>
    ),
  });
  const title = 'Tenant systems';
  act(() => {
    store.set(tenantDocumentTitleAtom, { pathname: page.href, title, noSuffix: true });
    updateDocumentTitle(title, true);
  });
  expect(document.title).toBe(title);

  jsdomReconfigure({ url: `https://localhost${page.href}/next` });
  rerender();
  expect(document.title).toBe('Systems - Advisor | RHEL');
});
