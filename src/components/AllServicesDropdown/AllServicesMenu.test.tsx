import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Provider, createStore } from 'jotai';
import AllServicesMenu, { AllServicesMenuProps } from './AllServicesMenu';
import type { AllServicesSection } from '../AllServices/allServicesLinks';
import { layoutBannerHiddenAtom } from '../../state/atoms/releaseAtom';
import { localizeServiceTiles } from '../../utils/feoLocalization';
import french from '../../../testdata/feo-localization/messages.fr.json';

// Mock child components to isolate the unit under test
jest.mock('../FavoriteServices/ServicesGallery', () => ({
  __esModule: true,
  default: () => <div data-testid="favorites-gallery">Favorites Gallery</div>,
}));

const mockLinkSections: AllServicesSection[] = [
  {
    id: 'ai',
    title: 'AI/ML',
    description: 'AI and machine learning services',
    links: [],
  },
  {
    id: 'openshift',
    title: 'OpenShift',
    description: 'OpenShift platform services',
    links: [],
  },
];

const defaultProps = {
  setIsOpen: jest.fn(),
  isOpen: true,
  menuRef: React.createRef<HTMLDivElement>(),
  linkSections: mockLinkSections,
  favoritedServices: [],
};

const renderMenu = (props: Partial<AllServicesMenuProps> = {}, storeOverrides?: (store: ReturnType<typeof createStore>) => void) => {
  const store = createStore();
  if (storeOverrides) {
    storeOverrides(store);
  }
  const menu = (overrides: Partial<AllServicesMenuProps>) => (
    <MemoryRouter>
      <Provider store={store}>
        <AllServicesMenu {...defaultProps} {...props} {...overrides} />
      </Provider>
    </MemoryRouter>
  );
  const { rerender } = render(menu({}));
  return (overrides: Partial<AllServicesMenuProps>) => rerender(menu(overrides));
};

describe('AllServicesMenu', () => {
  it('should set aria-label to "My Favorite services" when Favorites tab is active', () => {
    renderMenu();
    // Favorites tab is the default active tab
    expect(screen.getByRole('tabpanel', { name: 'My Favorite services' })).toBeInTheDocument();
  });

  it('should set aria-label to the selected service description when a service tab is active', async () => {
    renderMenu();
    // Click on the OpenShift tab to switch away from Favorites
    const openshiftTab = screen.getByRole('tab', { name: 'OpenShift' });
    await userEvent.click(openshiftTab);

    expect(screen.getByRole('tabpanel', { name: 'OpenShift platform services' })).toBeInTheDocument();
  });

  it('updates the selected category heading and tile when its catalog arrives', async () => {
    const sections: AllServicesSection[] = [
      ...mockLinkSections,
      {
        id: 'security',
        title: 'Security',
        links: [
          {
            id: 'user-access',
            frontendRef: 'rbac',
            section: 'security',
            group: 'access',
            title: 'User Access',
            href: '/iam/user-access/users',
          },
        ],
      },
    ];
    const rerenderMenu = renderMenu({ linkSections: sections });
    await userEvent.click(screen.getByRole('tab', { name: 'Security' }));
    expect(screen.getByRole('heading', { name: 'Security' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'User Access' })).toBeInTheDocument();

    rerenderMenu({ linkSections: localizeServiceTiles(sections, french) });

    expect(screen.getByRole('tab', { name: 'Sécurité', selected: true })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sécurité' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Accès utilisateur Gérer qui peut faire quoi' })).toHaveAttribute('href', '/iam/user-access/users');
  });

  it('should not use first section description as aria-label when Favorites tab is active', () => {
    renderMenu();
    // The bug: aria-label showed the first section's description (AI/ML) even on Favorites tab
    expect(screen.queryByRole('tabpanel', { name: 'AI and machine learning services' })).not.toBeInTheDocument();
  });

  it('should not apply preview-offset class when layoutBannerHiddenAtom is true', () => {
    renderMenu({}, (store) => {
      store.set(layoutBannerHiddenAtom, true);
    });
    const menuEl = screen.getByTestId('chr-c__find-app-service');
    expect(menuEl.classList.contains('preview-offset')).toBe(false);
  });
});
