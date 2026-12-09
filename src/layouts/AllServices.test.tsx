/**
 * Unit tests for AllServices drawer wiring
 *
 * These tests verify that the drawer infrastructure is properly wired
 * when feature flags are enabled, matching the pattern from DefaultLayout.tsx
 */

// Mock dependencies
jest.mock('../components/Header/Header', () => ({
  Header: () => <div data-testid="mock-header">Header</div>,
}));

jest.mock('../components/Stratosphere/RedirectBanner', () => ({
  __esModule: true,
  default: () => <div data-testid="mock-redirect-banner">RedirectBanner</div>,
}));

jest.mock('../components/AllServices/AllServicesSection', () => ({
  __esModule: true,
  default: ({ title }: { title: string }) => <div data-testid="mock-all-services-section">{title}</div>,
}));

jest.unmock('react-intl');

jest.unmock('../components/NotificationsDrawer/DrawerPanelContent');

jest.mock('@scalprum/react-core', () => ({
  ScalprumComponent: (props: Record<string, unknown>) => <div data-testid="scalprum-content" data-scope={props.scope} />,
}));

jest.mock('@redhat-cloud-services/frontend-components/Spinner', () => ({
  __esModule: true,
  default: () => <div data-testid="spinner" />,
}));

const mockUseFlag = jest.fn<boolean, [string]>();
jest.mock('@unleash/proxy-client-react', () => ({
  useFlag: (flagName: string) => mockUseFlag(flagName),
}));

import { act, fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import { Provider, createStore } from 'jotai';
import AllServices from './AllServices';
import { drawerPanelContentAtom } from '../state/atoms/drawerPanelContentAtom';
import { notificationDrawerExpandedAtom } from '../state/atoms/notificationDrawerAtom';
import ChromeAuthContext from '../auth/ChromeAuthContext';
import InternalChromeContext from '../utils/internalChromeContext';
import { visibleBundlesAtom, visibleServiceTilesAtom, visibleServiceTilesErrorAtom, visibleServiceTilesReadyAtom } from '../state/atoms/visibleBundlesAtom';
import englishMessages from '../locales/en.json';

const mockUser = {
  identity: {
    account_number: '123456',
    org_id: 'org123',
    user: {
      username: 'testuser',
      email: 'test@redhat.com',
      first_name: 'Test',
      last_name: 'User',
      is_org_admin: false,
      is_internal: false,
    },
  },
};

const mockAuthContextValue = {
  user: mockUser,
  token: 'test-token',
  ready: true,
  login: jest.fn(),
  logout: jest.fn(),
  getUser: jest.fn<Promise<typeof mockUser>, []>().mockResolvedValue(mockUser),
  getToken: jest.fn<Promise<string>, []>().mockResolvedValue('test-token'),
};

const mockInternalChromeContextValue = {
  drawerActions: {
    toggleDrawerContent: jest.fn(),
  },
};

const renderAllServices = (flagOverrides: Record<string, boolean> = {}, store = createStore(), locale = 'en', messages = englishMessages) => {
  const defaultFlags: Record<string, boolean> = {
    'platform.chrome.notifications-drawer': false,
    'platform.chrome.help-panel': false,
    'platform.chrome.learning-resources-quickstarts': false,
    'platform.chrome.allservices.redesign': false,
  };

  const flags = { ...defaultFlags, ...flagOverrides };
  mockUseFlag.mockImplementation((name: string) => flags[name] ?? false);

  store.set(visibleServiceTilesAtom, [{ title: 'Available services', links: [{ title: 'Available service', href: '/available-service' }] }]);
  store.set(visibleServiceTilesReadyAtom, true);

  return {
    store,
    ...render(
      <MemoryRouter>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <ChromeAuthContext.Provider value={mockAuthContextValue as any}>
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <InternalChromeContext.Provider value={mockInternalChromeContextValue as any}>
            <Provider store={store}>
              <IntlProvider locale={locale} messages={messages}>
                <AllServices />
              </IntlProvider>
            </Provider>
          </InternalChromeContext.Provider>
        </ChromeAuthContext.Provider>
      </MemoryRouter>
    ),
  };
};

describe('AllServices - redesigned search', () => {
  it('does not show an empty state when a translated link matches only in the redesign', () => {
    const store = createStore();
    store.set(visibleBundlesAtom, [{ id: 'insights', title: 'Insights', navItems: [] }]);
    renderAllServices({ 'platform.chrome.allservices.redesign': true }, store, 'fr', {
      ...englishMessages,
      findAppOrService: 'Rechercher un service',
      noResultsFound: 'Aucun résultat',
      redHatAiCatalog: 'Catalogue IA de Red Hat',
    });

    const search = screen.getByPlaceholderText('Rechercher un service');
    fireEvent.change(search, { target: { value: 'Catalogue IA' } });
    expect(screen.getByRole('link', { name: 'Catalogue IA de Red Hat' })).toBeInTheDocument();
    expect(screen.queryByText('Aucun résultat')).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'zzzzxyz' } });
    expect(screen.getByText('Aucun résultat')).toBeInTheDocument();
  });
});

describe('AllServices - Drawer Wiring', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('keeps the page and available catalog content when a service tile error arrives after mount', () => {
    const { store } = renderAllServices();

    expect(screen.getByRole('heading', { name: 'All Services' })).toBeTruthy();
    expect(screen.getByText('Available services')).toBeTruthy();

    expect(() => act(() => store.set(visibleServiceTilesErrorAtom, true))).not.toThrow();
    expect(screen.getByRole('heading', { name: 'All Services' })).toBeTruthy();
    expect(screen.getByText('Available services')).toBeTruthy();
    expect(screen.getByText(englishMessages.allServicesLoadError)).toBeTruthy();
  });

  describe('Component renders without crashing', () => {
    it('should render when no drawer flags are enabled', () => {
      const { container } = renderAllServices();
      expect(container.querySelector('#chrome-app-render-root')).toBeTruthy();
    });

    it('should render when help-panel flag is enabled', () => {
      const { container } = renderAllServices({
        'platform.chrome.help-panel': true,
      });
      expect(container.querySelector('#chrome-app-render-root')).toBeTruthy();
    });

    it('should render when notifications-drawer flag is enabled', () => {
      const { container } = renderAllServices({
        'platform.chrome.notifications-drawer': true,
      });
      expect(container.querySelector('#chrome-app-render-root')).toBeTruthy();
    });

    it('should render when both drawer flags are enabled', () => {
      const { container } = renderAllServices({
        'platform.chrome.help-panel': true,
        'platform.chrome.notifications-drawer': true,
      });
      expect(container.querySelector('#chrome-app-render-root')).toBeTruthy();
    });
  });

  describe('Drawer state management', () => {
    it('should initialize with drawer collapsed', () => {
      const { store } = renderAllServices({
        'platform.chrome.help-panel': true,
      });

      expect(store.get(notificationDrawerExpandedAtom)).toBe(false);
    });

    it('should allow drawer expanded state to be set via atom', () => {
      const { store } = renderAllServices({
        'platform.chrome.help-panel': true,
      });

      store.set(notificationDrawerExpandedAtom, true);
      expect(store.get(notificationDrawerExpandedAtom)).toBe(true);

      store.set(notificationDrawerExpandedAtom, false);
      expect(store.get(notificationDrawerExpandedAtom)).toBe(false);
    });

    it('should allow drawer content atom to be set', () => {
      const { store } = renderAllServices({
        'platform.chrome.help-panel': true,
      });

      store.set(drawerPanelContentAtom, {
        scope: 'learningResources',
        module: './HelpPanel',
      });

      const content = store.get(drawerPanelContentAtom);
      expect(content).toEqual({
        scope: 'learningResources',
        module: './HelpPanel',
      });
    });

    it('should allow drawer content atom to be cleared', () => {
      const { store } = renderAllServices({
        'platform.chrome.help-panel': true,
      });

      store.set(drawerPanelContentAtom, {
        scope: 'learningResources',
        module: './HelpPanel',
      });
      expect(store.get(drawerPanelContentAtom)).toBeTruthy();

      store.set(drawerPanelContentAtom, undefined);
      expect(store.get(drawerPanelContentAtom)).toBeUndefined();
    });
  });
});
