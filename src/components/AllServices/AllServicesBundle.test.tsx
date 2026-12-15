import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AllServicesBundle from './AllServicesBundle';
import type { BundleNavigation } from '../../@types/types';
import { localizeBundles } from '../../utils/feoLocalization';

it.each([
  ['ansible', 'Overview', '/ansible/ansible-dashboard', 'Vue d’ensemble'],
  ['insights', 'Dashboard', '/insights/home', 'Tableau de bord'],
])('keeps translated %s shortcuts in the bundle header', (id, title, href, translatedTitle) => {
  const primary = { id: `${id}-landing`, title, href, i18nKey: 'nav.primary' };
  const resources = { id: 'training', title: 'Learning Resources', href: `/${id}/training`, i18nKey: 'nav.resources' };
  const bundle: BundleNavigation = {
    id,
    title: 'Example bundle',
    navItems: [
      id === 'insights' ? { title: 'Services', navItems: [{ title: 'General', navItems: [primary] }] } : primary,
      { title: 'Help', navItems: [resources] },
    ],
  };
  const [localized] = localizeBundles([bundle], {
    'nav.primary.title': translatedTitle,
    'nav.resources.title': 'Ressources de formation',
  });

  render(
    <MemoryRouter>
      <AllServicesBundle {...localized} />
    </MemoryRouter>
  );

  const header = within(screen.getByRole('heading', { name: bundle.title }).closest<HTMLElement>('.pf-v6-c-card__header')!);
  expect(header.getByRole('link', { name: translatedTitle })).toHaveAttribute('href', href);
  expect(header.getByRole('link', { name: 'Ressources de formation' })).toHaveAttribute('href', resources.href);
});

it('uses exact English titles for untranslated shortcuts', () => {
  render(
    <MemoryRouter>
      <AllServicesBundle
        id="example"
        title="Example bundle"
        navItems={[
          { id: 'overview', title: 'overview', href: '/example/landing' },
          { title: 'Tour', href: '/example/overview' },
          { id: 'example-home', title: 'Overview', href: '/example/home' },
          { title: 'Learning Resources', href: '/example/training' },
        ]}
      />
    </MemoryRouter>
  );

  const header = within(screen.getByRole('heading', { name: 'Example bundle' }).closest<HTMLElement>('.pf-v6-c-card__header')!);
  expect(header.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
    ['Overview', '/example/home'],
    ['Learning Resources', '/example/training'],
  ]);
});
