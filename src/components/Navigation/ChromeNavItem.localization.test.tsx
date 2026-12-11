import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider, createStore } from 'jotai';
import ChromeNavItem from './ChromeNavItem';
import { activeProductAtom } from '../../state/atoms/activeProductAtom';
import { FeoMessages, localizeNavItem } from '../../utils/feoLocalization';
import french from '../../../testdata/feo-localization/messages.fr.json';

it('renders catalog capitalization verbatim while title-casing English fallback', () => {
  const item = {
    appId: 'rbac',
    title: 'workspaces',
    href: '/iam/user-access/workspaces',
    i18nKey: 'navseg.rbac.shared-access.workspaces',
  };
  const nav = (messages: FeoMessages) => (
    <MemoryRouter>
      <ChromeNavItem {...localizeNavItem(item, messages)} />
    </MemoryRouter>
  );
  const { rerender } = render(nav({}));
  expect(screen.getByRole('link', { name: 'Workspaces' })).toHaveAttribute('href', item.href);

  rerender(nav(french));

  expect(screen.getByRole('link', { name: 'Espaces de travail' })).toHaveAttribute('href', item.href);
});

it('refreshes the active product when the catalog changes without a route change', () => {
  const item = {
    appId: 'rbac',
    title: 'Roles',
    product: 'Red Hat Access',
    href: '/iam/user-access/roles',
    i18nKey: 'nav.rbac.iam.user-access.access.routes.roles',
  };
  const store = createStore();
  const nav = (messages: FeoMessages) => (
    <Provider store={store}>
      <MemoryRouter initialEntries={[item.href]}>
        <ChromeNavItem {...localizeNavItem(item, messages)} active />
      </MemoryRouter>
    </Provider>
  );
  const { rerender } = render(nav({}));
  expect(store.get(activeProductAtom)).toBe('Red Hat Access');

  rerender(nav(french));

  expect(store.get(activeProductAtom)).toBe('Accès Red Hat');
});
