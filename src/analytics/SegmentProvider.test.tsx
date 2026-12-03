import React from 'react';
import { render, waitFor } from '@testing-library/react';
import axios from 'axios';
import { emailDomain } from './SegmentProvider';
import usePageEvent, { type PageEventInitialization, getPageEventOptions } from './usePageEvent';
import getOrganization from '../auth/OIDCConnector/getOrganization';
import ChromeAuthContext from '../auth/ChromeAuthContext';
import { notifyThemeTelemetryPreferencesChanged } from '../utils/themeTelemetry';

// Mock all dependencies before importing the component
const mockIdentify = jest.fn();
const mockGroup = jest.fn();
const mockPage = jest.fn();
const mockLoad = jest.fn();
const mockInitialLoad = jest.fn();
const mockReplacementIdentify = jest.fn();
const mockReplacementGroup = jest.fn();
const mockReplacementPage = jest.fn();
const mockIntercomGet = axios.get as jest.Mock;
const mockFlags = new Set<string>();
let mockActiveModule = 'test-app';
let mockPathname = '/insights/dashboard';
let mockSearch = '';
const mockWaitForRenderedThemeInitialization = jest.fn(() => Promise.resolve());

jest.mock('@unleash/proxy-client-react', () => ({
  useFlag: (flag: string) => mockFlags.has(flag),
}));

jest.mock('@segment/analytics-next', () => ({
  AnalyticsBrowser: Object.assign(
    jest.fn().mockImplementation(() => ({
      identify: mockIdentify,
      group: mockGroup,
      page: mockPage,
      instance: { settings: {} },
      load(this: { instance: { settings: Record<string, unknown> } }, { writeKey }: { writeKey: string }, options: Record<string, unknown>) {
        mockInitialLoad({ writeKey }, options);
        this.instance.settings.writeKey = writeKey;
      },
    })),
    { load: (...args: unknown[]) => mockLoad(...args) }
  ),
}));

jest.mock('../utils/common', () => ({
  ITLess: jest.fn(() => false),
  isProd: jest.fn(() => false),
}));

jest.mock('../utils/themeTelemetry', () => ({
  ...jest.requireActual('../utils/themeTelemetry'),
  waitForRenderedThemeInitialization: () => mockWaitForRenderedThemeInitialization(),
}));

jest.mock('react-router-dom', () => ({
  useLocation: jest.fn(() => ({ pathname: mockPathname, search: mockSearch })),
}));

jest.mock('axios', () => ({
  get: jest.fn(),
}));

jest.mock('./SegmentContext', () => ({
  __esModule: true,
  default: {
    Provider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  },
}));

jest.mock('./resetIntegrations', () => ({
  resetIntegrations: jest.fn(),
}));

jest.mock('../hooks/useBundle', () => ({
  getUrl: jest.fn(() => 'insights'),
}));

jest.mock('./usePageEvent', () => ({
  __esModule: true,
  default: jest.fn(),
  getPageEventLocationKey: (pathname: string, search: string) => JSON.stringify([pathname, search]),
  getPageEventOptions: jest.fn(() => []),
}));

jest.mock('../auth/ChromeAuthContext', () => ({
  __esModule: true,
  default: React.createContext({
    user: {
      identity: {
        internal: {
          org_id: 'org-123',
          account_id: 'acct-456',
        },
        account_number: 'EBS-789',
        user: {
          is_org_admin: true,
          is_internal: false,
          locale: 'en_US',
          email: 'testuser@redhat.com',
          first_name: 'Test',
          last_name: 'User',
          username: 'testuser',
          is_active: true,
        },
        organization: {
          name: 'Test Org',
        },
      },
      entitlements: {
        insights: { is_entitled: true, is_trial: false },
      },
    },
  }),
}));

jest.mock('jotai', () => ({
  useAtomValue: jest.fn((atom: unknown) => {
    if (atom === '__activeModuleAtom__') return mockActiveModule;
    if (atom === '__activeModuleDefinitionReadAtom__') return undefined;
    if (atom === '__isPreviewAtom__') return false;
    return undefined;
  }),
}));

jest.mock('../state/atoms/activeModuleAtom', () => ({
  activeModuleAtom: '__activeModuleAtom__',
  activeModuleDefinitionReadAtom: '__activeModuleDefinitionReadAtom__',
}));

jest.mock('../state/atoms/releaseAtom', () => ({
  isPreviewAtom: '__isPreviewAtom__',
}));

describe('emailDomain', () => {
  it('should extract domain from email', () => {
    expect(emailDomain('user@redhat.com')).toBe('redhat.com');
  });

  it('should return lowercase domain', () => {
    expect(emailDomain('user@RedHat.COM')).toBe('redhat.com');
  });

  it('should return null for email without @', () => {
    expect(emailDomain('invalid-email')).toBeNull();
  });

  it('should return null for empty string', () => {
    expect(emailDomain('')).toBeNull();
  });

  it('should return null for undefined', () => {
    expect(emailDomain()).toBeNull();
  });

  it('should handle subdomains', () => {
    expect(emailDomain('user@mail.example.co.uk')).toBe('mail.example.co.uk');
  });
});

describe('SegmentProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIntercomGet.mockResolvedValue({ data: { data: { dev: 'mock-hash' } } });
    mockLoad.mockReturnValue({
      identify: mockReplacementIdentify,
      group: mockReplacementGroup,
      page: mockReplacementPage,
      instance: undefined,
    });
    mockFlags.clear();
    mockActiveModule = 'test-app';
    mockPathname = '/insights/dashboard';
    mockSearch = '';
    mockWaitForRenderedThemeInitialization.mockResolvedValue(undefined);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    jsdomReset();
  });

  it.each([
    { hostname: 'stage.foo.redhat.com', optIn: false, disable: true },
    { hostname: 'console.redhat.com', optIn: false, disable: false },
    { hostname: 'stage.foo.redhat.com', optIn: true, disable: false },
  ])('sets disable=$disable for both Segment loads on $hostname (opt-in=$optIn)', async ({ hostname, optIn, disable }) => {
    jsdomReconfigure({ url: `https://${hostname}` });
    if (optIn) {
      localStorage.setItem('chrome:analytics:local-dev', 'true');
    }
    const { default: SegmentProvider } = await import('./SegmentProvider');
    const view = render(<SegmentProvider />);
    await waitFor(() => expect(mockIdentify).toHaveBeenCalled());
    expect(mockInitialLoad).toHaveBeenCalledWith(expect.any(Object), expect.objectContaining({ disable }));

    mockActiveModule = 'acs';
    view.rerender(<SegmentProvider />);
    await waitFor(() => expect(mockReplacementIdentify).toHaveBeenCalled());
    expect(mockLoad).toHaveBeenCalledWith(expect.any(Object), expect.objectContaining({ disable }));
  });

  it('disables the Pendo destination for initial and replacement Segment loads', async () => {
    const { default: SegmentProvider } = await import('./SegmentProvider');

    const view = render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    expect(mockInitialLoad).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        integrations: expect.objectContaining({ Pendo: false }),
      })
    );

    mockActiveModule = 'acs';
    view.rerender(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => {
      expect(mockLoad).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({
          integrations: expect.objectContaining({ Pendo: false }),
        })
      );
    });
  });

  it('should include email_domain in group traits', async () => {
    const { default: SegmentProvider } = await import('./SegmentProvider');

    render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => {
      expect(mockGroup).toHaveBeenCalled();
    });

    const groupCall = mockGroup.mock.calls[0];
    const traits = groupCall[1];
    expect(traits).toHaveProperty('email_domain', 'redhat.com');
    expect(traits).toHaveProperty('organization_name', 'Test Org');
    expect(traits).toHaveProperty('name', 'Test Org');
    expect(traits).toHaveProperty('account_number', 'EBS-789');
    expect(traits).toHaveProperty('cloud_org_id', 'org-123');
  });

  it('includes default theme preferences in Segment identify traits', async () => {
    const { default: SegmentProvider } = await import('./SegmentProvider');

    render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => {
      expect(mockIdentify).toHaveBeenCalledWith('acct-456', expect.objectContaining({ colorSchemeSetting: 'light', contrastModeSetting: 'default' }), {
        context: { groupId: 'org-123' },
        integrations: { Intercom: { user_hash: 'mock-hash' } },
      });
    });
  });

  it('passes the Intercom hash as an Identify integration override on initial identification', async () => {
    const { default: SegmentProvider } = await import('./SegmentProvider');

    render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => expect(mockIdentify).toHaveBeenCalled());

    expect(mockIdentify.mock.calls[0][1]).toHaveProperty('cloud_user_id', 'acct-456');
    expect(mockIdentify.mock.calls[0][2]).toEqual({
      context: { groupId: 'org-123' },
      integrations: { Intercom: { user_hash: 'mock-hash' } },
    });
  });

  it('uses is_internal from the Hydra profile for the internal identify trait', async () => {
    const { default: SegmentProvider } = await import('./SegmentProvider');

    render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => expect(mockIdentify).toHaveBeenCalled());

    const traits = mockIdentify.mock.calls[0][1];
    expect(traits).toHaveProperty('internal', false);
  });

  it('continues Segment initialization when the Intercom hash request times out', async () => {
    mockIntercomGet.mockRejectedValueOnce(new Error('timeout'));
    const { default: SegmentProvider } = await import('./SegmentProvider');

    render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => {
      expect(mockIdentify).toHaveBeenCalledWith('acct-456', expect.any(Object), expect.any(Object));
      expect(mockPage).toHaveBeenCalled();
    });

    expect(mockIntercomGet).toHaveBeenCalledWith('/api/chrome-service/v1/user/intercom', {
      params: { app: 'test-app' },
      timeout: 10_000,
    });
    expect(mockIdentify.mock.calls[0][2].context).toEqual({ groupId: 'org-123' });
    expect(mockIdentify.mock.calls[0][2].integrations).toBeUndefined();
  });

  it('continues Segment initialization without an Intercom integration override when no hash is returned', async () => {
    mockIntercomGet.mockResolvedValueOnce({ data: { data: {} } });
    const { default: SegmentProvider } = await import('./SegmentProvider');

    render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => {
      expect(mockIdentify).toHaveBeenCalledWith('acct-456', expect.any(Object), expect.any(Object));
      expect(mockPage).toHaveBeenCalled();
    });

    expect(mockIdentify.mock.calls[0][2]).toEqual({ context: { groupId: 'org-123' } });
    expect(mockIdentify.mock.calls[0][1]).toHaveProperty('cloud_user_id', 'acct-456');
  });

  it('uses system defaults when Chrome system theme settings are enabled', async () => {
    mockFlags.add('platform.chrome.dark-mode');
    mockFlags.add('platform.chrome.dark-mode_system');
    mockFlags.add('platform.chrome.high-contrast');
    const { default: SegmentProvider } = await import('./SegmentProvider');

    render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => {
      expect(mockIdentify).toHaveBeenCalledWith(
        'acct-456',
        expect.objectContaining({ colorSchemeSetting: 'system', contrastModeSetting: 'system' }),
        expect.any(Object)
      );
    });
  });

  it('uses theme flag defaults that resolve while identity is initializing', async () => {
    let resolveIntercomHash: (response: { data: { data: { dev: string } } }) => void = () => undefined;
    mockIntercomGet.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveIntercomHash = resolve;
        })
    );
    const { default: SegmentProvider } = await import('./SegmentProvider');
    const view = render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => expect(mockIntercomGet).toHaveBeenCalledTimes(1));
    mockFlags.add('platform.chrome.dark-mode');
    mockFlags.add('platform.chrome.dark-mode_system');
    mockFlags.add('platform.chrome.high-contrast');
    view.rerender(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );
    resolveIntercomHash({ data: { data: { dev: 'mock-hash' } } });

    await waitFor(() => {
      expect(mockIdentify).toHaveBeenCalledWith(
        'acct-456',
        expect.objectContaining({ colorSchemeSetting: 'system', contrastModeSetting: 'system' }),
        expect.any(Object)
      );
    });
  });

  it('waits for rendered theme initialization before sending initial Identify and Page events', async () => {
    let resolveThemeInitialization: () => void = () => undefined;
    mockWaitForRenderedThemeInitialization.mockReturnValue(
      new Promise<void>((resolve) => {
        resolveThemeInitialization = resolve;
      })
    );
    const { default: SegmentProvider } = await import('./SegmentProvider');

    render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => {
      expect(mockWaitForRenderedThemeInitialization).toHaveBeenCalled();
    });
    expect(mockIdentify).not.toHaveBeenCalled();
    expect(mockGroup).not.toHaveBeenCalled();
    expect(mockPage).not.toHaveBeenCalled();

    localStorage.setItem('chrome:theme', 'system');
    localStorage.setItem('chrome:high-contrast', 'system');
    notifyThemeTelemetryPreferencesChanged();
    expect(mockIdentify).not.toHaveBeenCalled();

    resolveThemeInitialization();

    await waitFor(() => {
      expect(mockIdentify).toHaveBeenCalledWith(
        'acct-456',
        expect.objectContaining({ colorSchemeSetting: 'system', contrastModeSetting: 'system' }),
        expect.any(Object)
      );
      expect(mockGroup).toHaveBeenCalled();
      expect(mockPage).toHaveBeenCalled();
    });
  });

  it('uses the current route for initial Identify and Page events after initialization waits', async () => {
    let resolveThemeInitialization: () => void = () => undefined;
    mockWaitForRenderedThemeInitialization.mockReturnValue(
      new Promise<void>((resolve) => {
        resolveThemeInitialization = resolve;
      })
    );
    const { default: SegmentProvider } = await import('./SegmentProvider');
    const view = render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => expect(mockWaitForRenderedThemeInitialization).toHaveBeenCalled());
    mockPathname = '/inventory/new';
    mockSearch = '?source=current';
    view.rerender(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );
    resolveThemeInitialization();

    await waitFor(() => expect(mockPage).toHaveBeenCalled());
    expect(mockIdentify).toHaveBeenCalledWith('acct-456', expect.objectContaining({ urlSegment1: 'inventory', urlSegment2: 'new' }), expect.any(Object));
    expect(getPageEventOptions).toHaveBeenCalledWith({
      pathname: '/inventory/new',
      search: '?source=current',
      user: expect.any(Object),
    });
  });

  it('supersedes a pending initial operation and selects the latest module SDK', async () => {
    let resolveFirstThemeInitialization: () => void = () => undefined;
    mockWaitForRenderedThemeInitialization.mockReturnValueOnce(
      new Promise<void>((resolve) => {
        resolveFirstThemeInitialization = resolve;
      })
    );
    const { default: SegmentProvider } = await import('./SegmentProvider');
    const view = render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => expect(mockWaitForRenderedThemeInitialization).toHaveBeenCalledTimes(1));

    mockActiveModule = 'acs';
    view.rerender(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => expect(mockReplacementPage).toHaveBeenCalledTimes(1));
    resolveFirstThemeInitialization();
    await Promise.resolve();

    expect(mockReplacementPage).toHaveBeenCalledTimes(1);
    expect(mockPage).not.toHaveBeenCalled();
  });

  it('identifies a replacement SDK instance before its instance is ready when the latest module reuses its write key', async () => {
    mockActiveModule = 'acs';
    const { default: SegmentProvider } = await import('./SegmentProvider');
    const view = render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => expect(mockPage).toHaveBeenCalled());

    let resolveFirstReplacementHash: (response: { data: { data: { dev: string } } }) => void = () => undefined;
    mockIntercomGet
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirstReplacementHash = resolve;
          })
      )
      .mockResolvedValueOnce({ data: { data: { dev: 'latest-hash' } } });

    mockActiveModule = 'inventory';
    view.rerender(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => expect(mockLoad).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(mockIntercomGet).toHaveBeenCalledTimes(2));
    localStorage.setItem('chrome:theme', 'dark');
    localStorage.setItem('chrome:high-contrast', 'default');
    localStorage.setItem('chrome:glass-theme', 'true');
    notifyThemeTelemetryPreferencesChanged();
    expect(mockReplacementIdentify).not.toHaveBeenCalled();

    mockActiveModule = 'dashboard';
    view.rerender(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => {
      expect(mockReplacementIdentify).toHaveBeenCalledWith('acct-456', expect.objectContaining({ colorSchemeSetting: 'dark', contrastModeSetting: 'glass' }), {
        context: { groupId: 'org-123' },
        integrations: { Intercom: { user_hash: 'latest-hash' } },
      });
      expect(mockReplacementGroup).toHaveBeenCalled();
    });

    resolveFirstReplacementHash({ data: { data: { dev: 'stale-hash' } } });
    await Promise.resolve();
    expect(mockReplacementIdentify).toHaveBeenCalledTimes(1);
    expect(mockReplacementGroup).toHaveBeenCalledTimes(1);
  });

  it('re-identifies a changed user even when the Segment write key stays the same', async () => {
    const { default: SegmentProvider } = await import('./SegmentProvider');
    const Consumer = ({ accountId }: { accountId: string }) => (
      <ChromeAuthContext.Consumer>
        {(auth) => (
          <ChromeAuthContext.Provider
            value={{
              ...auth,
              user: {
                ...auth.user,
                identity: {
                  ...auth.user.identity,
                  internal: { ...auth.user.identity.internal, account_id: accountId },
                },
              },
            }}
          >
            <SegmentProvider>
              <div>test child</div>
            </SegmentProvider>
          </ChromeAuthContext.Provider>
        )}
      </ChromeAuthContext.Consumer>
    );
    const view = render(<Consumer accountId="acct-456" />);

    await waitFor(() => expect(mockPage).toHaveBeenCalled());
    expect(mockIdentify).toHaveBeenCalledWith('acct-456', expect.any(Object), {
      context: { groupId: 'org-123' },
      integrations: { Intercom: { user_hash: 'mock-hash' } },
    });
    mockIdentify.mockClear();
    mockGroup.mockClear();
    mockIntercomGet.mockResolvedValueOnce({ data: { data: {} } });

    view.rerender(<Consumer accountId="acct-next" />);

    await waitFor(() => {
      expect(mockIdentify).toHaveBeenCalledWith('acct-next', expect.any(Object), expect.any(Object));
      expect(mockGroup).toHaveBeenCalledWith('org-123', expect.any(Object));
    });
    expect(mockIdentify.mock.calls[0][1]).toHaveProperty('cloud_user_id', 'acct-next');
    expect(mockIdentify.mock.calls[mockIdentify.mock.calls.length - 1][2]).toEqual({
      context: { groupId: 'org-123' },
    });
    expect(mockLoad).not.toHaveBeenCalled();
  });

  it('releases Page events when a pending user update is superseded by the already identified user', async () => {
    const { default: SegmentProvider } = await import('./SegmentProvider');
    const Consumer = ({ accountId }: { accountId: string }) => (
      <ChromeAuthContext.Consumer>
        {(auth) => (
          <ChromeAuthContext.Provider
            value={{
              ...auth,
              user: {
                ...auth.user,
                identity: {
                  ...auth.user.identity,
                  internal: { ...auth.user.identity.internal, account_id: accountId },
                },
              },
            }}
          >
            <SegmentProvider>
              <div>test child</div>
            </SegmentProvider>
          </ChromeAuthContext.Provider>
        )}
      </ChromeAuthContext.Consumer>
    );
    const view = render(<Consumer accountId="acct-456" />);

    await waitFor(() => expect(mockPage).toHaveBeenCalled());

    let resolveChangedUserHash: (response: { data: { data: { dev: string } } }) => void = () => undefined;
    mockIntercomGet.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveChangedUserHash = resolve;
        })
    );
    view.rerender(<Consumer accountId="acct-next" />);
    await waitFor(() => expect(mockIntercomGet).toHaveBeenCalledTimes(2));

    const pageEventCalls = (usePageEvent as jest.Mock).mock.calls;
    const initialization = pageEventCalls[pageEventCalls.length - 1][1] as PageEventInitialization;
    const pendingIdentity = initialization.identityState.current;
    expect(pendingIdentity).toBeDefined();

    view.rerender(<Consumer accountId="acct-456" />);
    const wasReleased = await Promise.race([
      pendingIdentity!.promise.then(() => true),
      new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 100)),
    ]);
    expect(wasReleased).toBe(true);

    resolveChangedUserHash({ data: { data: { dev: 'stale-hash' } } });
    await Promise.resolve();
  });

  it('updates Segment identify traits when theme preferences change', async () => {
    const { default: SegmentProvider } = await import('./SegmentProvider');
    render(
      <SegmentProvider>
        <div>test child</div>
      </SegmentProvider>
    );

    await waitFor(() => expect(mockIdentify).toHaveBeenCalled());
    mockIdentify.mockClear();
    localStorage.setItem('chrome:theme', 'system');
    localStorage.setItem('chrome:high-contrast', 'high');
    notifyThemeTelemetryPreferencesChanged();

    await waitFor(() => {
      expect(mockIdentify).toHaveBeenCalledWith('acct-456', expect.objectContaining({ colorSchemeSetting: 'system', contrastModeSetting: 'high-contrast' }), {
        context: { groupId: 'org-123' },
        integrations: { Intercom: { user_hash: 'mock-hash' } },
      });
    });
  });

  it('sends the organization name recovered from the access token', async () => {
    const { default: SegmentProvider } = await import('./SegmentProvider');
    const accessToken = `header.${Buffer.from(JSON.stringify({ organization: { name: 'Insights QA' } })).toString('base64url')}.signature`;
    const organization = getOrganization(undefined, accessToken);
    const Consumer = () => (
      <ChromeAuthContext.Consumer>
        {(auth) => (
          <ChromeAuthContext.Provider value={{ ...auth, user: { ...auth.user, identity: { ...auth.user.identity, organization } } }}>
            <SegmentProvider>
              <div>test child</div>
            </SegmentProvider>
          </ChromeAuthContext.Provider>
        )}
      </ChromeAuthContext.Consumer>
    );

    render(<Consumer />);
    await waitFor(() => expect(mockGroup).toHaveBeenCalledWith('org-123', expect.objectContaining({ name: 'Insights QA', organization_name: 'Insights QA' })));
  });
});
