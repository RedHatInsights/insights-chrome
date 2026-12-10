import React from 'react';
import { configure, fireEvent, render, screen } from '@testing-library/react';
import { Provider, createStore } from 'jotai';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import Tools from './Tools';
import ChromeAuthContext from '../../auth/ChromeAuthContext';
import InternalChromeContext from '../../utils/internalChromeContext';
import { useFlag, useFlagsStatus } from '@unleash/proxy-client-react';

// Configure data-ouia-component-id as the test ID attribute
// This allows using screen.getByTestId/queryByTestId for OUIA IDs
configure({ testIdAttribute: 'data-ouia-component-id' });

jest.unmock('react-intl');

jest.mock('@unleash/proxy-client-react', () => ({
  useFlag: jest.fn(() => false),
  useFlagsStatus: jest.fn(() => ({ flagsReady: true, flagsError: null })),
}));
jest.mock('../../hooks/useOrgOptIn', () => ({
  useOrgOptIn: () => ({ v2OptedIn: false, isLoading: false, isError: false, isResolved: true }),
}));
jest.mock('@scalprum/react-core', () => ({
  ScalprumComponent: () => <div />,
}));
jest.mock('../../chrome/darkModeStoreBridge', () => ({
  getCachedDarkModeStore: jest.fn(),
  useDarkModeIsDark: () => false,
}));
jest.mock('./UserToggle', () => ({
  __esModule: true,
  default: ({ extraItems }: { extraItems?: React.ReactNode }) => <div>{extraItems}</div>,
}));
interface MockDropdownItem {
  title: React.ReactNode;
  description?: React.ReactNode;
  isHidden?: boolean;
  isDisabled?: boolean;
  ouiaId?: string;
}

interface MockDropdownGroup {
  title?: string;
  isHidden?: boolean;
  items?: MockDropdownItem[];
  customContent?: React.ReactNode;
}

interface MockDropdownItemWithClick extends MockDropdownItem {
  onClick?: () => void;
  isSelected?: boolean;
}

interface MockDropdownGroupWithClick extends Omit<MockDropdownGroup, 'items'> {
  items?: MockDropdownItemWithClick[];
}

jest.mock('./SettingsToggle', () => ({
  __esModule: true,
  default: ({ dropdownItems }: { dropdownItems: MockDropdownGroupWithClick[] }) => (
    <div>
      {dropdownItems.map((group, i: number) =>
        group.isHidden ? null : (
          <div key={i}>
            {group.title && <h3>{group.title}</h3>}
            {group.customContent
              ? group.customContent
              : group.items
                  ?.filter((item) => !item.isHidden)
                  .map((item, j: number) => (
                    <div
                      key={j}
                      data-ouia-component-id={item.ouiaId}
                      data-selected={item.isSelected ? 'true' : undefined}
                      data-disabled={item.isDisabled ? 'true' : undefined}
                      onClick={item.onClick}
                      role={item.onClick ? 'button' : undefined}
                    >
                      {item.title}
                      {item.description && <p>{item.description}</p>}
                    </div>
                  ))}
          </div>
        )
      )}
    </div>
  ),
}));
jest.mock('../../hooks/useTheme', () => ({
  useTheme: () => ({
    themeMode: 'light',
    setLightMode: jest.fn(),
    setDarkMode: jest.fn(),
    setSystemMode: jest.fn(),
  }),
  ThemeVariants: { light: 'light', dark: 'dark', system: 'system' },
}));
const mockEnableGlass = jest.fn();
const mockDisableGlass = jest.fn();
jest.mock('../../hooks/useGlassTheme', () => ({
  useGlassTheme: () => ({
    isGlassTheme: false,
    enableGlass: mockEnableGlass,
    disableGlass: mockDisableGlass,
  }),
}));
const mockSetFeltEnabled = jest.fn();
const mockSetFeltDisabled = jest.fn();
const mockFeltThemeState = { isFeltTheme: false, forceEnabled: false };
jest.mock('../../hooks/useFeltTheme', () => ({
  useFeltTheme: () => ({
    ...mockFeltThemeState,
    setFeltEnabled: mockSetFeltEnabled,
    setFeltDisabled: mockSetFeltDisabled,
  }),
}));
const mockSetDefaultContrast = jest.fn();
const mockSetHighContrast = jest.fn();
const mockSetSystemContrast = jest.fn();
jest.mock('../../hooks/useHighContrast', () => ({
  useHighContrast: () => ({
    contrastMode: 0,
    setDefaultContrast: mockSetDefaultContrast,
    setHighContrast: mockSetHighContrast,
    setSystemContrast: mockSetSystemContrast,
  }),
  HighContrastVariants: { default: 0, high: 1, system: 2 },
}));
jest.mock('../../hooks/useSupportCaseData', () => ({
  __esModule: true,
  default: () => ({}),
}));

const mockedUseFlag = useFlag as unknown as jest.Mock;
const mockedUseFlagsStatus = useFlagsStatus as unknown as jest.Mock;

const mockUser = {
  identity: {
    account_number: '123456',
    user: { username: 'test-user', email: 'test@example.com', is_internal: false, is_org_admin: false },
    internal: { org_id: '789', account_id: '456' },
  },
  entitlements: {},
};

const defaultFlags: Record<string, boolean> = {
  'platform.sources.integrations': false,
  // platform.rbac.workspaces replaced by useOrgOptIn hook
  'platform.chrome.help-panel': false,
  'platform.chrome.learning-resources-quickstarts': false,
  'platform.chrome.ask-redhat-help': false,
  'platform.learning-resources.global-learning-resources': false,
  'platform.chrome.itless': false,
  'platform.chrome.dark-mode': false,
  'platform.chrome.dark-mode_system': false,
  'platform.chrome.felt-theme': false,
  'platform.chrome-felt-auto': false,
  'platform.chrome.glass-theme': false,
  'platform.chrome.high-contrast': false,
  'platform.chrome.notifications-drawer': false,
  'console.chrome-scheduler_drawer': false,
};

const mockInternalChromeContext = {
  drawerActions: { toggleDrawerContent: jest.fn() },
};

import { hydratePreviewAtom, layoutForceFeltThemeAtom, layoutForceGlassThemeAtom } from '../../state/atoms/releaseAtom';
import { drawerPanelContentAtom } from '../../state/atoms/drawerPanelContentAtom';
import { setServiceDegradedAtom } from '../../state/atoms/degradedStateAtom';
import { notificationDrawerExpandedAtom } from '../../state/atoms/notificationDrawerAtom';
import type { ToolbarConfig } from './Header';

const renderTools = (
  flagOverrides: Partial<typeof defaultFlags> = {},
  toolbarConfig?: ToolbarConfig,
  store?: ReturnType<typeof createStore>,
  catalog?: Record<string, string>
) => {
  const flags = { ...defaultFlags, ...flagOverrides };
  mockedUseFlag.mockImplementation((name: string) => flags[name] ?? false);
  const jotaiStore = store ?? createStore();

  return render(
    <MemoryRouter>
      <IntlProvider
        locale={catalog ? 'fr' : 'en'}
        messages={catalog}
        onError={(error) => {
          if (error.code !== 'MISSING_TRANSLATION') throw error;
        }}
      >
        <ChromeAuthContext.Provider value={{ user: mockUser, token: 'test-token' } as any}>
          <InternalChromeContext.Provider value={mockInternalChromeContext as any}>
            <Provider store={jotaiStore}>
              <Tools toolbarConfig={toolbarConfig} />
            </Provider>
          </InternalChromeContext.Provider>
        </ChromeAuthContext.Provider>
      </IntlProvider>
    </MemoryRouter>
  );
};

describe('Tools - mobile Preview action', () => {
  it.each([
    [false, {}, 'Utiliser la version préliminaire'],
    [true, {}, "Cessez d'utiliser la version préliminaire"],
    [false, { mobileUsePreview: 'Passer à la version préliminaire' }, 'Passer à la version préliminaire'],
    [true, { mobileStopUsingPreview: 'Quitter la version préliminaire' }, 'Quitter la version préliminaire'],
  ] as const)('renders the localized action (Preview active: %s, new messages: %j)', (isPreview, fullSentence, expectedLabel) => {
    const store = createStore();
    store.set(hydratePreviewAtom, isPreview);
    renderTools({}, undefined, store, {
      use: 'Utiliser',
      stopUsing: "Cessez d'utiliser",
      betaRelease: 'la version préliminaire',
      ...fullSentence,
    });

    expect(screen.getByRole('menuitem', { name: expectedLabel })).toBeInTheDocument();
  });
});

describe('Tools - dark mode system feature flag', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('when dark mode is disabled', () => {
    it('should not render color scheme section', () => {
      renderTools({ 'platform.chrome.dark-mode': false });
      expect(screen.queryByText('Color scheme')).not.toBeInTheDocument();
    });
  });

  describe('when dark mode enabled and system theme enabled', () => {
    it('should render all three color scheme options as ToggleGroup', () => {
      renderTools({
        'platform.chrome.dark-mode': true,
        'platform.chrome.dark-mode_system': true,
      });

      expect(screen.getByText('Color scheme')).toBeInTheDocument();
      expect(document.getElementById('color-scheme-system')).toBeInTheDocument();
      expect(document.getElementById('color-scheme-light')).toBeInTheDocument();
      expect(document.getElementById('color-scheme-dark')).toBeInTheDocument();
    });
  });

  describe('when dark mode enabled but system theme disabled', () => {
    it('should render only Light and Dark options', () => {
      renderTools({
        'platform.chrome.dark-mode': true,
        'platform.chrome.dark-mode_system': false,
      });

      expect(screen.getByText('Color scheme')).toBeInTheDocument();
      expect(document.getElementById('color-scheme-light')).toBeInTheDocument();
      expect(document.getElementById('color-scheme-dark')).toBeInTheDocument();
    });

    it('should not render system option', () => {
      renderTools({
        'platform.chrome.dark-mode': true,
        'platform.chrome.dark-mode_system': false,
      });

      expect(document.getElementById('color-scheme-system')).not.toBeInTheDocument();
    });
  });

  describe('settings menu structure', () => {
    it('should render Settings and IAM groups', () => {
      renderTools({ 'platform.chrome.dark-mode': true });

      expect(screen.getAllByText('Settings').length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('Identity and Access Management')).toBeInTheDocument();
    });
  });

  describe('settings menu OUIA IDs', () => {
    it('should have OUIA ID on preview toggle', () => {
      renderTools();
      expect(screen.getByTestId('PreviewSwitcher')).toBeInTheDocument();
    });

    it('should enable the preview toggle when personalization is healthy', () => {
      renderTools();
      expect(screen.getByTestId('PreviewSwitcher')).not.toHaveAttribute('data-disabled');
    });

    it('should disable the preview toggle when personalization is degraded', () => {
      const store = createStore();
      store.set(setServiceDegradedAtom, { service: 'userPersonalization', degraded: true });
      renderTools({}, undefined, store);
      expect(screen.getByTestId('PreviewSwitcher')).toHaveAttribute('data-disabled', 'true');
    });

    it('should render color scheme ToggleGroupItems when dark mode is enabled', () => {
      renderTools({
        'platform.chrome.dark-mode': true,
        'platform.chrome.dark-mode_system': true,
      });

      expect(document.getElementById('color-scheme-system')).toBeInTheDocument();
      expect(document.getElementById('color-scheme-light')).toBeInTheDocument();
      expect(document.getElementById('color-scheme-dark')).toBeInTheDocument();
    });

    it('should have OUIA IDs on Settings menu items', () => {
      renderTools();

      expect(screen.getByTestId('settings-menu-integrations')).toBeInTheDocument();
      expect(screen.getByTestId('settings-menu-notifications')).toBeInTheDocument();
    });

    it('should have OUIA IDs on IAM menu items', () => {
      renderTools();

      expect(screen.getByTestId('UserAccess')).toBeInTheDocument();
      expect(screen.getByTestId('settings-menu-identity-provider')).toBeInTheDocument();
      expect(screen.getByTestId('settings-menu-auth-factors')).toBeInTheDocument();
      expect(screen.getByTestId('settings-menu-service-accounts')).toBeInTheDocument();
    });

    it('should not render integrations OUIA ID when ITLess is enabled', () => {
      renderTools({ 'platform.chrome.itless': true });

      expect(screen.queryByTestId('settings-menu-integrations')).not.toBeInTheDocument();
    });
  });

  describe('scheduler drawer feature flag', () => {
    it('should not render Scheduler item when flag is disabled', () => {
      renderTools({ 'console.chrome-scheduler_drawer': false });
      expect(screen.queryByText('Scheduler')).not.toBeInTheDocument();
    });

    it('should render Scheduler item when flag is enabled', () => {
      renderTools({ 'console.chrome-scheduler_drawer': true });
      expect(screen.getByText('Scheduler')).toBeInTheDocument();
      expect(screen.getByTestId('settings-menu-scheduler')).toBeInTheDocument();
    });

    it('should call toggleDrawerContent with schedulerUi scope when clicked', () => {
      renderTools({ 'console.chrome-scheduler_drawer': true });
      const schedulerItem = screen.getByTestId('settings-menu-scheduler');
      fireEvent.click(schedulerItem);
      expect(mockInternalChromeContext.drawerActions.toggleDrawerContent).toHaveBeenCalledWith({
        scope: 'schedulerUi',
        module: './SchedulerPanelContent',
      });
    });

    it('should mark Scheduler item as selected when the scheduler drawer is open', () => {
      const store = createStore();
      store.set(drawerPanelContentAtom, { scope: 'schedulerUi', module: './SchedulerPanelContent' });
      store.set(notificationDrawerExpandedAtom, true);
      renderTools({ 'console.chrome-scheduler_drawer': true }, undefined, store);
      expect(screen.getByTestId('settings-menu-scheduler')).toHaveAttribute('data-selected', 'true');
    });

    it('should not mark Scheduler item as selected when the drawer is collapsed via the panel close button', () => {
      const store = createStore();
      // Closing via the panel "x" collapses the drawer but leaves drawerPanelContentAtom set.
      store.set(drawerPanelContentAtom, { scope: 'schedulerUi', module: './SchedulerPanelContent' });
      store.set(notificationDrawerExpandedAtom, false);
      renderTools({ 'console.chrome-scheduler_drawer': true }, undefined, store);
      expect(screen.getByTestId('settings-menu-scheduler')).not.toHaveAttribute('data-selected');
    });

    it('should not mark Scheduler item as selected when a different drawer is open', () => {
      const store = createStore();
      store.set(drawerPanelContentAtom, { scope: 'notifications', module: './NotificationsPanel' });
      renderTools({ 'console.chrome-scheduler_drawer': true }, undefined, store);
      expect(screen.getByTestId('settings-menu-scheduler')).not.toHaveAttribute('data-selected');
    });
  });

  describe('glass theme in contrast mode', () => {
    it('should render Glass option in contrast mode when glass flag is enabled', () => {
      renderTools({ 'platform.chrome.glass-theme': true });
      expect(screen.getByText('Contrast mode')).toBeInTheDocument();
      expect(document.getElementById('contrast-glass')).toBeInTheDocument();
    });

    it('should not render Glass option when glass flag is disabled', () => {
      renderTools({ 'platform.chrome.glass-theme': false });
      expect(document.getElementById('contrast-glass')).not.toBeInTheDocument();
    });

    it('should show contrast mode section when only glass flag is enabled', () => {
      renderTools({ 'platform.chrome.glass-theme': true, 'platform.chrome.high-contrast': false });
      expect(screen.getByText('Contrast mode')).toBeInTheDocument();
      expect(document.getElementById('contrast-system')).toBeInTheDocument();
      expect(document.getElementById('contrast-default')).toBeInTheDocument();
      expect(document.getElementById('contrast-glass')).toBeInTheDocument();
      expect(document.getElementById('contrast-high')).not.toBeInTheDocument();
    });
  });
});

describe('Tools - toolbarConfig visibility', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should render help button by default', () => {
    renderTools();
    expect(screen.getByLabelText('Help menu')).toBeInTheDocument();
  });

  it('should hide help button when toolbarConfig.hideHelp is true', () => {
    renderTools({}, { hideHelp: true });
    expect(screen.queryByLabelText('Help menu')).not.toBeInTheDocument();
  });

  it('should still render settings when help is hidden', () => {
    renderTools({}, { hideHelp: true });
    expect(screen.getAllByText('Settings').length).toBeGreaterThanOrEqual(1);
  });

  it('should render help panel toggle when help-panel flag is enabled', () => {
    renderTools({ 'platform.chrome.help-panel': true });
    expect(screen.getByLabelText('Toggle help panel')).toBeInTheDocument();
  });

  it('should hide help panel toggle when toolbarConfig.hideHelp is true', () => {
    renderTools({ 'platform.chrome.help-panel': true }, { hideHelp: true });
    expect(screen.queryByLabelText('Toggle help panel')).not.toBeInTheDocument();
  });

  it('should not render help items in mobile dropdown when hideHelp is true', () => {
    renderTools({}, { hideHelp: true });
    // Mobile dropdown should exclude aboutMenuDropdownItems when hideHelp is set
    expect(screen.queryByText('Support options')).not.toBeInTheDocument();
    expect(screen.queryByText('Status page')).not.toBeInTheDocument();
  });

  it('should render help items in mobile dropdown by default', () => {
    renderTools();
    // Mobile dropdown includes aboutMenuDropdownItems when hideHelp is not set
    expect(screen.getByText('Support options')).toBeInTheDocument();
    expect(screen.getByText('Status page')).toBeInTheDocument();
  });

  it('should render settings menu by default', () => {
    renderTools();
    expect(screen.getByTestId('PreviewSwitcher')).toBeInTheDocument();
  });

  it('should hide settings menu when toolbarConfig.hideSettings is true', () => {
    renderTools({}, { hideSettings: true });
    expect(screen.queryByTestId('PreviewSwitcher')).not.toBeInTheDocument();
  });

  it('should still render help button when settings is hidden', () => {
    renderTools({}, { hideSettings: true });
    expect(screen.getByLabelText('Help menu')).toBeInTheDocument();
  });

  it('should hide both settings and help when both are true', () => {
    renderTools({}, { hideSettings: true, hideHelp: true });
    expect(screen.queryByTestId('PreviewSwitcher')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Help menu')).not.toBeInTheDocument();
  });

  it('should not render settings or preview switcher in mobile dropdown when hideSettings is true', () => {
    renderTools({}, { hideSettings: true });
    // Neither desktop settings menu nor mobile settings link should appear
    expect(screen.queryAllByText('Settings')).toHaveLength(0);
  });

  it('should render settings link in mobile dropdown by default', () => {
    renderTools();
    // Both desktop settings menu group title (H3) and mobile settings link (SPAN) should appear
    const settingsElements = screen.queryAllByText('Settings');
    expect(settingsElements.length).toBeGreaterThanOrEqual(2);
  });

  it('should not render an orphan separator in mobile dropdown when both settings and help are hidden', () => {
    renderTools({}, { hideSettings: true, hideHelp: true });
    expect(screen.queryAllByText('Settings')).toHaveLength(0);
    expect(screen.queryByText('Support options')).not.toBeInTheDocument();
    expect(screen.queryByText('Status page')).not.toBeInTheDocument();
    // Verify no stray dividers: when both sections empty, no separator items should be in mobile dropdown
    const dividers = document.querySelectorAll('li > hr.pf-v6-c-divider');
    expect(dividers).toHaveLength(0);
  });
});

describe('Tools - settingsGroups config', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should show all groups when no settingsGroups provided', () => {
    renderTools({ 'platform.chrome.dark-mode': true, 'platform.chrome.high-contrast': true, 'platform.chrome.felt-theme': true });
    expect(screen.getByTestId('PreviewSwitcher')).toBeInTheDocument();
    expect(screen.getByText('Identity and Access Management')).toBeInTheDocument();
    expect(screen.getByText('Theme')).toBeInTheDocument();
    expect(screen.getByText('Color scheme')).toBeInTheDocument();
    expect(screen.getByText('Contrast mode')).toBeInTheDocument();
  });

  it('should show only preview when showPreview is true', () => {
    renderTools({}, { settingsGroups: { showPreview: true } });
    expect(screen.getByTestId('PreviewSwitcher')).toBeInTheDocument();
    expect(screen.queryByText('Identity and Access Management')).not.toBeInTheDocument();
  });

  it('should show only settings group when showSettingsGroup is true', () => {
    renderTools({}, { settingsGroups: { showSettingsGroup: true } });
    expect(screen.queryByTestId('PreviewSwitcher')).not.toBeInTheDocument();
    expect(screen.getByText('Notifications')).toBeInTheDocument();
  });

  it('should show only IAM when showIAM is true', () => {
    renderTools({}, { settingsGroups: { showIAM: true } });
    expect(screen.getByText('Identity and Access Management')).toBeInTheDocument();
    expect(screen.queryByTestId('PreviewSwitcher')).not.toBeInTheDocument();
  });

  it('should show only theme when showTheme is true', () => {
    renderTools({ 'platform.chrome.felt-theme': true }, { settingsGroups: { showTheme: true } });
    expect(screen.getByText('Theme')).toBeInTheDocument();
    expect(screen.queryByTestId('PreviewSwitcher')).not.toBeInTheDocument();
  });

  it('should show only color scheme when showColorScheme is true', () => {
    renderTools({ 'platform.chrome.dark-mode': true }, { settingsGroups: { showColorScheme: true } });
    expect(screen.getByText('Color scheme')).toBeInTheDocument();
    expect(screen.queryByTestId('PreviewSwitcher')).not.toBeInTheDocument();
    expect(screen.queryByText('Identity and Access Management')).not.toBeInTheDocument();
  });

  it('should show only contrast mode when showContrastMode is true', () => {
    renderTools({ 'platform.chrome.high-contrast': true }, { settingsGroups: { showContrastMode: true } });
    expect(screen.getByText('Contrast mode')).toBeInTheDocument();
    expect(screen.queryByTestId('PreviewSwitcher')).not.toBeInTheDocument();
  });

  it('should show multiple groups when multiple flags are true', () => {
    renderTools({ 'platform.chrome.dark-mode': true }, { settingsGroups: { showPreview: true, showColorScheme: true } });
    expect(screen.getByTestId('PreviewSwitcher')).toBeInTheDocument();
    expect(screen.getByText('Color scheme')).toBeInTheDocument();
    expect(screen.queryByText('Identity and Access Management')).not.toBeInTheDocument();
  });

  it('should hide preview from mobile dropdown when settingsGroups excludes it', () => {
    renderTools({}, { settingsGroups: { showSettingsGroup: true } });
    expect(screen.queryByText(/Preview/)).not.toBeInTheDocument();
  });

  it('should hide settings link from mobile dropdown when settingsGroups excludes it', () => {
    renderTools({}, { settingsGroups: { showPreview: true } });
    const settingsElements = screen.queryAllByText('Settings');
    expect(settingsElements).toHaveLength(0);
  });

  it('should only show color scheme when Lightwell config is used', () => {
    renderTools(
      { 'platform.chrome.dark-mode': true, 'platform.chrome.high-contrast': true, 'platform.chrome.felt-theme': true },
      { settingsGroups: { showColorScheme: true } }
    );

    expect(screen.queryByTestId('PreviewSwitcher')).not.toBeInTheDocument();
    expect(screen.queryByText('Integrations')).not.toBeInTheDocument();
    expect(screen.queryByText('Identity and Access Management')).not.toBeInTheDocument();
    expect(screen.queryByText('Theme')).not.toBeInTheDocument();
    expect(screen.queryByText('Contrast mode')).not.toBeInTheDocument();

    expect(screen.getByText('Color scheme')).toBeInTheDocument();
  });
});

describe('Tools - high contrast feature flag', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('when high contrast is disabled', () => {
    it('should not render contrast mode section when both flags disabled', () => {
      renderTools({ 'platform.chrome.high-contrast': false, 'platform.chrome.glass-theme': false });
      expect(screen.queryByText('Contrast mode')).not.toBeInTheDocument();
    });
  });

  describe('when high contrast is enabled', () => {
    it('should render contrast mode section with toggle group', () => {
      renderTools({ 'platform.chrome.high-contrast': true });

      expect(screen.getByText('Contrast mode')).toBeInTheDocument();
      expect(document.getElementById('contrast-system')).toBeInTheDocument();
      expect(document.getElementById('contrast-default')).toBeInTheDocument();
      expect(document.getElementById('contrast-high')).toBeInTheDocument();
    });

    it('should call setSystemContrast and disableGlass when System is clicked', () => {
      renderTools({ 'platform.chrome.high-contrast': true });
      const systemBtn = document.getElementById('contrast-system');
      fireEvent.click(systemBtn!);
      expect(mockSetSystemContrast).toHaveBeenCalled();
      expect(mockDisableGlass).toHaveBeenCalled();
    });

    it('should call setDefaultContrast and disableGlass when Default is clicked', () => {
      renderTools({ 'platform.chrome.high-contrast': true });
      const defaultBtn = document.getElementById('contrast-default');
      fireEvent.click(defaultBtn!);
      expect(mockSetDefaultContrast).toHaveBeenCalled();
      expect(mockDisableGlass).toHaveBeenCalled();
    });

    it('should call setHighContrast and disableGlass when High contrast is clicked', () => {
      renderTools({ 'platform.chrome.high-contrast': true });
      const highBtn = document.getElementById('contrast-high');
      fireEvent.click(highBtn!);
      expect(mockSetHighContrast).toHaveBeenCalled();
      expect(mockDisableGlass).toHaveBeenCalled();
    });
  });
});

describe('Tools - theme toggle', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFeltThemeState.isFeltTheme = false;
    mockFeltThemeState.forceEnabled = false;
  });

  it('should not render theme section when felt-theme flag is disabled', () => {
    renderTools({ 'platform.chrome.felt-theme': false });
    expect(screen.queryByText('Theme')).not.toBeInTheDocument();
  });

  it('should render theme section when felt-theme flag is enabled', () => {
    renderTools({ 'platform.chrome.felt-theme': true });
    expect(screen.getByText('Theme')).toBeInTheDocument();
    expect(document.getElementById('theme-default')).toBeInTheDocument();
    expect(document.getElementById('theme-felt')).toBeInTheDocument();
  });

  it('should call setFeltEnabled when Project Felt is clicked', () => {
    renderTools({ 'platform.chrome.felt-theme': true });
    const feltBtn = document.getElementById('theme-felt');
    fireEvent.click(feltBtn!);
    expect(mockSetFeltEnabled).toHaveBeenCalled();
  });

  it('should call setFeltDisabled when Default is clicked', () => {
    renderTools({ 'platform.chrome.felt-theme': true });
    const defaultBtn = document.getElementById('theme-default');
    fireEvent.click(defaultBtn!);
    expect(mockSetFeltDisabled).toHaveBeenCalled();
  });

  it('should disable theme-default when felt is forced', () => {
    mockFeltThemeState.isFeltTheme = true;
    mockFeltThemeState.forceEnabled = true;
    const store = createStore();
    store.set(layoutForceFeltThemeAtom, true);
    renderTools({ 'platform.chrome.felt-theme': true }, undefined, store);

    const themeDefaultBtn = document.getElementById('theme-default');
    expect(themeDefaultBtn).toBeDisabled();
  });
});

describe('Tools - forced glass mode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFeltThemeState.isFeltTheme = false;
    mockFeltThemeState.forceEnabled = false;
  });

  it('should disable contrast items when glass is forced', () => {
    const store = createStore();
    store.set(layoutForceGlassThemeAtom, true);
    renderTools({ 'platform.chrome.high-contrast': true, 'platform.chrome.glass-theme': true }, undefined, store);

    expect(document.getElementById('contrast-system')).toBeDisabled();
    expect(document.getElementById('contrast-default')).toBeDisabled();
    expect(document.getElementById('contrast-high')).toBeDisabled();
  });

  it('should show theme section when glass is forced (Glass and Felt coexist)', () => {
    const store = createStore();
    store.set(layoutForceGlassThemeAtom, true);
    renderTools({ 'platform.chrome.felt-theme': true }, undefined, store);

    expect(screen.getByText('Theme')).toBeInTheDocument();
    expect(document.getElementById('theme-default')).toBeInTheDocument();
    expect(document.getElementById('theme-felt')).toBeInTheDocument();
  });

  it('should not disable glass button when glass is forced', () => {
    const store = createStore();
    store.set(layoutForceGlassThemeAtom, true);
    renderTools({ 'platform.chrome.glass-theme': true }, undefined, store);

    expect(document.getElementById('contrast-glass')).not.toBeDisabled();
  });
});

describe('Tools - glass ↔ high contrast mutual exclusivity', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFeltThemeState.isFeltTheme = false;
    mockFeltThemeState.forceEnabled = false;
  });

  it('should call setDefaultContrast and enableGlass when Glass is clicked', () => {
    renderTools({ 'platform.chrome.glass-theme': true, 'platform.chrome.high-contrast': true });
    const glassBtn = document.getElementById('contrast-glass');
    fireEvent.click(glassBtn!);
    expect(mockSetDefaultContrast).toHaveBeenCalled();
    expect(mockEnableGlass).toHaveBeenCalled();
  });

  it('should call disableGlass when switching from Glass to High contrast', () => {
    renderTools({ 'platform.chrome.glass-theme': true, 'platform.chrome.high-contrast': true });
    const highBtn = document.getElementById('contrast-high');
    fireEvent.click(highBtn!);
    expect(mockDisableGlass).toHaveBeenCalled();
    expect(mockSetHighContrast).toHaveBeenCalled();
  });

  it('should call disableGlass when switching from Glass to System contrast', () => {
    renderTools({ 'platform.chrome.glass-theme': true, 'platform.chrome.high-contrast': true });
    const systemBtn = document.getElementById('contrast-system');
    fireEvent.click(systemBtn!);
    expect(mockDisableGlass).toHaveBeenCalled();
    expect(mockSetSystemContrast).toHaveBeenCalled();
  });

  it('should call disableGlass when switching from Glass to Default contrast', () => {
    renderTools({ 'platform.chrome.glass-theme': true, 'platform.chrome.high-contrast': true });
    const defaultBtn = document.getElementById('contrast-default');
    fireEvent.click(defaultBtn!);
    expect(mockDisableGlass).toHaveBeenCalled();
    expect(mockSetDefaultContrast).toHaveBeenCalled();
  });
});

describe('Tools - about menu items', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should render about menu items when help-panel flag is disabled', () => {
    renderTools({ 'platform.chrome.help-panel': false });
    expect(screen.getByText('Support options')).toBeInTheDocument();
    expect(screen.getByText('Status page')).toBeInTheDocument();
  });

  it('should render ask-redhat item when flag is enabled', () => {
    renderTools({ 'platform.chrome.ask-redhat-help': true });
    expect(screen.getByText('Ask Red Hat')).toBeInTheDocument();
  });

  it('should render ITLess support URL in mobile dropdown', () => {
    renderTools({ 'platform.chrome.itless': true });
    expect(screen.getByText('Support options')).toBeInTheDocument();
  });

  it('should render learning resources link when flag is enabled', () => {
    renderTools({ 'platform.learning-resources.global-learning-resources': true });
    expect(screen.getByText('All learning resources')).toBeInTheDocument();
  });
});

describe('Tools - felt auto mode (platform.chrome-felt-auto)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFeltThemeState.isFeltTheme = false;
    mockFeltThemeState.forceEnabled = false;
  });

  it('should hide theme section when felt-auto flag is enabled, even if felt-theme flag is also enabled', () => {
    renderTools({ 'platform.chrome.felt-theme': true, 'platform.chrome-felt-auto': true });
    expect(screen.queryByText('Theme')).not.toBeInTheDocument();
    expect(document.getElementById('theme-default')).not.toBeInTheDocument();
    expect(document.getElementById('theme-felt')).not.toBeInTheDocument();
  });

  it('should hide theme section when only felt-auto flag is enabled', () => {
    renderTools({ 'platform.chrome.felt-theme': false, 'platform.chrome-felt-auto': true });
    expect(screen.queryByText('Theme')).not.toBeInTheDocument();
  });

  it('should show theme section when felt-theme is enabled and felt-auto is disabled', () => {
    renderTools({ 'platform.chrome.felt-theme': true, 'platform.chrome-felt-auto': false });
    expect(screen.getByText('Theme')).toBeInTheDocument();
    expect(document.getElementById('theme-default')).toBeInTheDocument();
    expect(document.getElementById('theme-felt')).toBeInTheDocument();
  });

  it('should preserve color scheme controls when felt-auto is enabled', () => {
    renderTools({ 'platform.chrome.dark-mode': true, 'platform.chrome-felt-auto': true });
    expect(screen.getByText('Color scheme')).toBeInTheDocument();
    expect(document.getElementById('color-scheme-light')).toBeInTheDocument();
    expect(document.getElementById('color-scheme-dark')).toBeInTheDocument();
  });

  it('should preserve contrast mode controls when felt-auto is enabled', () => {
    renderTools({ 'platform.chrome.high-contrast': true, 'platform.chrome.glass-theme': true, 'platform.chrome-felt-auto': true });
    expect(screen.getByText('Contrast mode')).toBeInTheDocument();
    expect(document.getElementById('contrast-default')).toBeInTheDocument();
    expect(document.getElementById('contrast-high')).toBeInTheDocument();
    expect(document.getElementById('contrast-glass')).toBeInTheDocument();
  });
});

describe('Tools - felt auto while flags are loading', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFeltThemeState.isFeltTheme = false;
    mockFeltThemeState.forceEnabled = false;
  });

  afterEach(() => {
    mockedUseFlagsStatus.mockReturnValue({ flagsReady: true, flagsError: null });
  });

  it('should hide theme section while flags are pending (auto-felt assumed enabled)', () => {
    mockedUseFlagsStatus.mockReturnValue({ flagsReady: false, flagsError: null });
    renderTools({ 'platform.chrome.felt-theme': true, 'platform.chrome-felt-auto': false });
    // While flags load, auto-felt is assumed true, so theme section stays hidden
    expect(screen.queryByText('Theme')).not.toBeInTheDocument();
  });

  it('should show theme section after flags resolve with felt-auto disabled', () => {
    mockedUseFlagsStatus.mockReturnValue({ flagsReady: true, flagsError: null });
    renderTools({ 'platform.chrome.felt-theme': true, 'platform.chrome-felt-auto': false });
    expect(screen.getByText('Theme')).toBeInTheDocument();
  });

  it('should hide theme section after flags resolve with felt-auto enabled', () => {
    mockedUseFlagsStatus.mockReturnValue({ flagsReady: true, flagsError: null });
    renderTools({ 'platform.chrome.felt-theme': true, 'platform.chrome-felt-auto': true });
    expect(screen.queryByText('Theme')).not.toBeInTheDocument();
  });

  it('should treat flags as resolved when flagsError is set', () => {
    mockedUseFlagsStatus.mockReturnValue({ flagsReady: false, flagsError: new Error('timeout') });
    renderTools({ 'platform.chrome.felt-theme': true, 'platform.chrome-felt-auto': false });
    // Error counts as resolved, so follow actual flag value
    expect(screen.getByText('Theme')).toBeInTheDocument();
  });
});
