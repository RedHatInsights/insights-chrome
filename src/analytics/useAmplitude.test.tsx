import { act, render, waitFor } from '@testing-library/react';
import { useFlag } from '@unleash/proxy-client-react';
import * as amplitude from '@amplitude/analytics-browser';
import { autocapturePlugin } from '@amplitude/plugin-autocapture-browser';

const MOCK_CHROME_ANALYTICS = {
  APIKey: 'feo-prod-engagement-key',
  APIKeyDev: 'feo-dev-engagement-key',
  autocaptureAPIKey: 'feo-prod-autocapture-key',
  autocaptureAPIKeyDev: 'feo-dev-autocapture-key',
};

// Default user mock data
const DEFAULT_MOCK_USER = {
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
      email: 'testuser@example.com',
      username: 'test-user',
      first_name: 'Test',
      last_name: 'User',
    },
    organization: {
      name: 'Test Org',
    },
  },
  entitlements: {
    insights: { is_entitled: true, is_trial: false },
    ansible: { is_entitled: false, is_trial: true },
  },
};

// Mutable mock state — tests mutate these before render
let mockModuleDefinition: Record<string, unknown> | undefined = { analytics: { amplitude: { APIKeyDev: 'module-dev-key' } } };
let mockChromeModules: Record<string, unknown> = { chrome: { analytics: MOCK_CHROME_ANALYTICS } };
let mockActiveModule = 'test-app';
let mockIsPreview = false;
let mockUser = DEFAULT_MOCK_USER;
let mockITLess = false;

jest.mock('@unleash/proxy-client-react', () => ({
  useFlag: jest.fn((flag: string) => {
    if (flag === 'platform.chrome.analytics.amplitude') return true;
    if (flag === 'platform.chrome.analytics.amplitude.autocapture') return false;
    return true;
  }),
}));
jest.mock('react-router-dom', () => ({ useNavigate: () => jest.fn() }));
jest.mock('../utils/common', () => ({ ITLess: () => mockITLess, isProd: () => false }));
jest.mock('../state/atoms/activeModuleAtom', () => ({
  activeModuleDefinitionReadAtom: '__ACTIVE_MODULE_ATOM__',
  activeModuleAtom: '__ACTIVE_MODULE_VALUE_ATOM__',
}));
jest.mock('../state/atoms/chromeModuleAtom', () => ({
  chromeModulesAtom: '__CHROME_MODULES_ATOM__',
}));
jest.mock('../state/atoms/releaseAtom', () => ({
  isPreviewAtom: '__IS_PREVIEW_ATOM__',
}));
// Create a getter for mockUser to avoid circular dependency
const getMockUser = () => mockUser;

jest.mock('../auth/ChromeAuthContext', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('react', () => {
  const actualReact = jest.requireActual('react');
  return {
    ...actualReact,
    useContext: jest.fn(() => {
      // Return mockUser getter to avoid initialization issues
      return { user: getMockUser() };
    }),
  };
});
jest.mock('../hooks/useBundle', () => ({
  getUrl: jest.fn(() => 'test-bundle'),
}));
jest.mock('jotai', () => ({
  useAtomValue: jest.fn((atom: unknown) => {
    if (atom === '__ACTIVE_MODULE_ATOM__') return mockModuleDefinition;
    if (atom === '__CHROME_MODULES_ATOM__') return mockChromeModules;
    if (atom === '__ACTIVE_MODULE_VALUE_ATOM__') return mockActiveModule;
    if (atom === '__IS_PREVIEW_ATOM__') return mockIsPreview;
    return undefined;
  }),
}));
jest.mock('./useSegment', () => ({ useSegment: () => ({ analytics: mockAnalyticsInstance, ready: true }) }));
jest.mock('@amplitude/analytics-browser', () => ({
  add: jest.fn(),
  init: jest.fn(() => ({
    promise: Promise.resolve(),
  })),
  setUserId: jest.fn(),
  reset: jest.fn(),
  identify: jest.fn(),
  Identify: jest.fn().mockImplementation(() => ({
    set: jest.fn().mockReturnThis(),
  })),
}));
jest.mock('@amplitude/plugin-autocapture-browser', () => ({
  autocapturePlugin: jest.fn(() => ({ name: 'autocapture' })),
}));

const onHandlers: Record<string, Array<(...args: unknown[]) => void>> = {};
const analyticsMock = {
  ready: jest.fn((cb: () => void) => Promise.resolve(cb())),
  user: jest.fn(() =>
    Promise.resolve({
      id: () => 'user-1',
      anonymousId: () => 'anon-1',
    })
  ),
  track: jest.fn(),
  on: (event: string, handler: (...args: unknown[]) => void) => {
    onHandlers[event] = onHandlers[event] || [];
    onHandlers[event].push(handler);
  },
  off: jest.fn(),
};
let mockAnalyticsInstance: typeof analyticsMock = analyticsMock;

import useAmplitude from './useAmplitude';

function TestComponent() {
  useAmplitude();
  return <div>ok</div>;
}

describe('useAmplitude', () => {
  beforeEach(() => {
    delete window.engagement;
    document.getElementById('amplitude-script')?.remove();
    jest.clearAllMocks();
    // Reset mutable mock state to defaults
    mockModuleDefinition = { analytics: { amplitude: { APIKeyDev: 'module-dev-key' } } };
    mockChromeModules = { chrome: { analytics: MOCK_CHROME_ANALYTICS } };
    mockActiveModule = 'test-app';
    mockIsPreview = false;
    mockUser = DEFAULT_MOCK_USER;
    mockITLess = false;
    mockAnalyticsInstance = analyticsMock;
    // Clear handler registry
    Object.keys(onHandlers).forEach((key) => delete onHandlers[key]);
  });

  afterEach(() => {
    localStorage.removeItem('chrome:analytics:local-dev');
    jsdomReset();
  });

  it('injects script with module-specific dev key when available', async () => {
    render(<TestComponent />);

    const script = document.getElementById('amplitude-script') as HTMLScriptElement;
    expect(script).toBeTruthy();
    // Module key takes priority over chrome FEO config
    expect(script.src).toContain('/module-dev-key.engagement.js');

    window.engagement = {
      boot: jest.fn(),
      shutdown: jest.fn(),
      forwardEvent: jest.fn(),
      setRouter: jest.fn(),
    };

    if (script.onload) {
      script.onload(new Event('load'));
    }

    await waitFor(() => expect(window.engagement?.boot).toHaveBeenCalledTimes(1));
    const arg = (window.engagement.boot as jest.Mock).mock.calls[0][0];
    expect(arg).toHaveProperty('user.user_id', 'acct-456');
    expect(arg.user).not.toHaveProperty('device_id');
    expect(Array.isArray(arg.integrations)).toBe(true);
    expect(analyticsMock.ready).not.toHaveBeenCalled();
    expect(analyticsMock.user).not.toHaveBeenCalled();

    expect(onHandlers['track']?.length).toBeGreaterThan(0);
    expect(onHandlers['page']?.length).toBeGreaterThan(0);
  });

  it('falls back to chrome FEO config key when module key is absent', async () => {
    mockModuleDefinition = undefined;

    render(<TestComponent />);

    const script = document.getElementById('amplitude-script') as HTMLScriptElement;
    expect(script).toBeTruthy();
    // Should use the FEO dev key
    expect(script.src).toContain('/feo-dev-engagement-key.engagement.js');
  });

  it('does not inject script when feature flag is disabled', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation(() => false);
    render(<TestComponent />);
    expect(document.getElementById('amplitude-script')).toBeFalsy();
    // Restore default mock
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return true;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return false;
      return true;
    });
  });

  it('logs error and does not boot when engagement is missing after script load', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<TestComponent />);
    const script = document.getElementById('amplitude-script') as HTMLScriptElement;
    expect(script).toBeTruthy();
    if (script.onload) {
      script.onload(new Event('load'));
    }
    await waitFor(() => expect(errorSpy).toHaveBeenCalled());
    expect(window.engagement?.boot).toBeUndefined();
    errorSpy.mockRestore();
  });

  it('handles script onerror', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<TestComponent />);
    const script = document.getElementById('amplitude-script') as HTMLScriptElement;
    expect(script).toBeTruthy();
    if (script.onerror) {
      script.onerror(new Event('error'));
    }
    await waitFor(() => expect(errorSpy).toHaveBeenCalled());
    errorSpy.mockRestore();
  });

  it('boots guides and surveys even when Segment destinations never become ready', async () => {
    window.engagement = {
      boot: jest.fn(),
      shutdown: jest.fn(),
      forwardEvent: jest.fn(),
      setRouter: jest.fn(),
    } as unknown as typeof window.engagement;
    analyticsMock.ready.mockImplementation(() => new Promise(() => {}));
    analyticsMock.user.mockImplementation(() => new Promise(() => {}));

    render(<TestComponent />);
    const script = document.getElementById('amplitude-script') as HTMLScriptElement;
    if (script.onload) {
      script.onload(new Event('load'));
    }

    await waitFor(() => expect(window.engagement?.boot).toHaveBeenCalledTimes(1));
    expect(analyticsMock.ready).not.toHaveBeenCalled();
    expect(analyticsMock.user).not.toHaveBeenCalled();
  });

  it('uses the latest Segment instance when forwarding engagement events', async () => {
    window.engagement = {
      boot: jest.fn(),
      shutdown: jest.fn(),
      forwardEvent: jest.fn(),
      setRouter: jest.fn(),
    } as unknown as typeof window.engagement;

    const { rerender } = render(<TestComponent />);
    const script = document.getElementById('amplitude-script') as HTMLScriptElement;
    if (script.onload) {
      script.onload(new Event('load'));
    }
    await waitFor(() => expect(window.engagement?.boot).toHaveBeenCalledTimes(1));

    const replacementAnalytics = {
      ...analyticsMock,
      track: jest.fn(),
      on: jest.fn(),
      off: jest.fn(),
    };
    mockAnalyticsInstance = replacementAnalytics;
    rerender(<TestComponent />);

    const bootOptions = (window.engagement?.boot as jest.Mock).mock.calls[0][0] as {
      integrations: Array<{
        track: (event: { event_type: string; event_properties: Record<string, unknown> }) => void;
      }>;
    };
    const event = { event_type: 'guide_test', event_properties: { source: 'test' } };
    bootOptions.integrations[0].track(event);

    expect(replacementAnalytics.track).toHaveBeenCalledWith(event.event_type, event.event_properties);
  });

  it('registers and cleans up handlers on the current Segment instance when boot resolves', async () => {
    let resolveBoot: (() => void) | undefined;
    const firstAnalytics = {
      ...analyticsMock,
      track: jest.fn(),
      on: jest.fn(),
      off: jest.fn(),
    };
    const replacementAnalytics = {
      ...analyticsMock,
      track: jest.fn(),
      on: jest.fn(),
      off: jest.fn(),
    };
    mockAnalyticsInstance = firstAnalytics;
    window.engagement = {
      boot: jest.fn(
        () =>
          new Promise<void>((resolve) => {
            resolveBoot = resolve;
          })
      ),
      shutdown: jest.fn(),
      forwardEvent: jest.fn(),
      setRouter: jest.fn(),
    } as unknown as typeof window.engagement;

    const { rerender, unmount } = render(<TestComponent />);
    const script = document.getElementById('amplitude-script') as HTMLScriptElement;
    if (script.onload) {
      script.onload(new Event('load'));
    }
    await waitFor(() => expect(window.engagement?.boot).toHaveBeenCalledTimes(1));

    mockAnalyticsInstance = replacementAnalytics;
    rerender(<TestComponent />);
    await act(async () => {
      resolveBoot?.();
    });

    await waitFor(() => expect(replacementAnalytics.on).toHaveBeenCalledTimes(2));
    expect(firstAnalytics.on).not.toHaveBeenCalled();

    unmount();

    expect(replacementAnalytics.off).toHaveBeenNthCalledWith(1, 'track', expect.any(Function));
    expect(replacementAnalytics.off).toHaveBeenNthCalledWith(2, 'page', expect.any(Function));
    expect(replacementAnalytics.off.mock.calls[0][1]).toBe(replacementAnalytics.off.mock.calls[1][1]);
    expect(firstAnalytics.off).not.toHaveBeenCalled();
  });

  it('detaches handlers on unmount', async () => {
    window.engagement = {
      boot: jest.fn(),
      shutdown: jest.fn(),
      forwardEvent: jest.fn(),
      setRouter: jest.fn(),
    } as unknown as typeof window.engagement;

    const { unmount } = render(<TestComponent />);
    const script = document.getElementById('amplitude-script') as HTMLScriptElement;
    if (script.onload) {
      script.onload(new Event('load'));
    }
    await waitFor(() => expect(window.engagement?.boot).toHaveBeenCalled());

    expect(onHandlers['track']?.length).toBeGreaterThan(0);
    expect(onHandlers['page']?.length).toBeGreaterThan(0);

    unmount();
    await waitFor(() => expect(analyticsMock.off).toHaveBeenCalled());
    const calls = (analyticsMock.off as jest.Mock).mock.calls;
    const events = calls.map((c: unknown[]) => c[0]);
    expect(events).toEqual(expect.arrayContaining(['track', 'page']));
    const handlerArgs = calls.map((c: unknown[]) => c[1]);
    expect(handlerArgs[0]).toBe(handlerArgs[1]);
    expect(typeof handlerArgs[0]).toBe('function');
  });

  it('warns when amplitude key is malformed (non-string)', async () => {
    mockModuleDefinition = { analytics: { amplitude: { APIKeyDev: {} } } };
    mockChromeModules = { chrome: { analytics: { ...MOCK_CHROME_ANALYTICS, APIKeyDev: undefined } } };

    const warnSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<TestComponent />);
    await waitFor(() => expect(warnSpy).toHaveBeenCalled());
    expect(document.getElementById('amplitude-script')).toBeFalsy();
    warnSpy.mockRestore();
  });

  it('skips autocapture on local-dev hosts until explicitly opted in', () => {
    jsdomReconfigure({ url: 'https://prod.foo.redhat.com' });
    jest.mocked(useFlag).withImplementation(
      (flag) => flag === 'platform.chrome.analytics.amplitude.autocapture',
      () => {
        const { rerender } = render(<TestComponent />);
        expect(amplitude.init).not.toHaveBeenCalled();
        expect(amplitude.add).not.toHaveBeenCalled();

        localStorage.setItem('chrome:analytics:local-dev', 'true');
        mockActiveModule = 'another-app';
        rerender(<TestComponent />);
        expect(amplitude.init).toHaveBeenCalledTimes(1);
      }
    );
  });

  it('initializes autocapture with FEO config key and enriched user properties', async () => {
    expect(amplitude).toBeDefined();
    expect(autocapturePlugin).toBeDefined();

    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });

    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    render(<TestComponent />);

    await waitFor(() => {
      expect(amplitude.add).toHaveBeenCalledWith({ name: 'autocapture' });

      // Verify init was called with proper config (no identifyOptions - that's not a real parameter)
      const initCall = (amplitude.init as jest.Mock).mock.calls[0];
      expect(initCall[0]).toBe('feo-dev-autocapture-key');
      expect(initCall[1]).toBe('acct-456');
      expect(initCall[2]).toMatchObject({
        defaultTracking: {
          sessions: true,
          pageViews: true,
          formInteractions: true,
          fileDownloads: true,
        },
      });
      expect(initCall[2]).not.toHaveProperty('identityStorage');

      // Verify identify was called with enriched user properties
      expect(amplitude.Identify).toHaveBeenCalled();
      const identifyInstance = (amplitude.Identify as jest.Mock).mock.results[0].value;
      expect(identifyInstance.set).toHaveBeenCalledWith('internal', false);
      expect(identifyInstance.set).toHaveBeenCalledWith('isBeta', false);
      expect(identifyInstance.set).toHaveBeenCalledWith('isOrgAdmin', true);
      expect(identifyInstance.set).toHaveBeenCalledWith('org_id', 'org-123');
      expect(identifyInstance.set).toHaveBeenCalledWith('account_id', 'acct-456');
      expect(identifyInstance.set).toHaveBeenCalledWith('account_number', 'EBS-789');
      expect(identifyInstance.set).toHaveBeenCalledWith('current_bundle', 'test-bundle');
      expect(identifyInstance.set).toHaveBeenCalledWith('current_app', 'test-app');
      expect(amplitude.identify).toHaveBeenCalledWith(identifyInstance);
    });

    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return true;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return false;
      return true;
    });
    logSpy.mockRestore();
  });

  it('initializes autocapture without waiting for Segment integrations to be ready', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });
    const segmentReadySpy = jest.spyOn(analyticsMock, 'ready').mockImplementation(() => undefined);

    render(<TestComponent />);

    await waitFor(() => expect(amplitude.init).toHaveBeenCalledWith('feo-dev-autocapture-key', 'acct-456', expect.any(Object)));
    expect(segmentReadySpy).not.toHaveBeenCalled();
    segmentReadySpy.mockRestore();
  });

  it('does not restore a persisted Amplitude user ID when the account ID is missing', async () => {
    mockUser = {
      ...DEFAULT_MOCK_USER,
      identity: {
        ...DEFAULT_MOCK_USER.identity,
        internal: undefined as unknown as typeof DEFAULT_MOCK_USER.identity.internal,
      },
    };
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });

    render(<TestComponent />);

    await waitFor(() => expect(amplitude.init).toHaveBeenCalled());
    expect(amplitude.init).toHaveBeenCalledWith('feo-dev-autocapture-key', undefined, expect.objectContaining({ identityStorage: 'none' }));
    expect(amplitude.reset).not.toHaveBeenCalled();
  });

  it('clears the Amplitude user ID before identifying when the account ID becomes undefined', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });

    const { rerender } = render(<TestComponent />);
    await waitFor(() => expect(amplitude.identify).toHaveBeenCalled());

    amplitude.setUserId.mockClear();
    amplitude.reset.mockClear();
    amplitude.identify.mockClear();
    mockUser = {
      ...DEFAULT_MOCK_USER,
      identity: {
        ...DEFAULT_MOCK_USER.identity,
        internal: undefined as unknown as typeof DEFAULT_MOCK_USER.identity.internal,
      },
    };
    rerender(<TestComponent />);

    await waitFor(() => {
      expect(amplitude.setUserId).toHaveBeenCalledWith(undefined);
      expect(amplitude.identify).toHaveBeenCalled();
    });
    expect(amplitude.setUserId.mock.invocationCallOrder[0]).toBeLessThan(amplitude.identify.mock.invocationCallOrder[0]);
    expect(amplitude.reset).not.toHaveBeenCalled();
    expect(amplitude.init).toHaveBeenCalledTimes(1);
  });

  it('resets the device identity before identifying a new user without an account ID', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });

    const { rerender } = render(<TestComponent />);
    await waitFor(() => expect(amplitude.identify).toHaveBeenCalled());

    amplitude.reset.mockClear();
    amplitude.identify.mockClear();
    mockUser = {
      ...DEFAULT_MOCK_USER,
      identity: {
        ...DEFAULT_MOCK_USER.identity,
        internal: undefined as unknown as typeof DEFAULT_MOCK_USER.identity.internal,
        user: { ...DEFAULT_MOCK_USER.identity.user, username: 'different-user' },
      },
    };
    rerender(<TestComponent />);

    await waitFor(() => expect(amplitude.identify).toHaveBeenCalled());
    expect(amplitude.reset).toHaveBeenCalledTimes(1);
    expect(amplitude.reset.mock.invocationCallOrder[0]).toBeLessThan(amplitude.identify.mock.invocationCallOrder[0]);
    expect(amplitude.init).toHaveBeenCalledTimes(1);
  });

  it('does not send identify properties from an earlier account when initialization completes', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });
    let resolveInit: (() => void) | undefined;
    (amplitude.init as jest.Mock).mockImplementationOnce(() => ({
      promise: new Promise<void>((resolve) => {
        resolveInit = resolve;
      }),
    }));

    const { rerender } = render(<TestComponent />);
    await waitFor(() => expect(amplitude.identify).toHaveBeenCalledTimes(1));

    amplitude.identify.mockClear();
    (amplitude.Identify as jest.Mock).mockClear();
    amplitude.setUserId.mockClear();
    mockUser = {
      ...DEFAULT_MOCK_USER,
      identity: {
        ...DEFAULT_MOCK_USER.identity,
        internal: { ...DEFAULT_MOCK_USER.identity.internal, account_id: 'acct-789' },
        user: { ...DEFAULT_MOCK_USER.identity.user, username: 'different-user' },
      },
    };
    rerender(<TestComponent />);

    await waitFor(() => expect(amplitude.identify).toHaveBeenCalledTimes(1));
    const currentIdentify = (amplitude.Identify as jest.Mock).mock.results[0].value;
    expect(currentIdentify.set).toHaveBeenCalledWith('account_id', 'acct-789');
    expect(amplitude.setUserId).toHaveBeenCalledWith('acct-789');

    await act(async () => {
      resolveInit?.();
      await Promise.resolve();
    });

    expect(amplitude.identify).toHaveBeenCalledTimes(1);
    expect(amplitude.init).toHaveBeenCalledTimes(1);
  });

  it('uses current properties when initialization completes without an account change', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });
    let resolveInit: (() => void) | undefined;
    (amplitude.init as jest.Mock).mockImplementationOnce(() => ({
      promise: new Promise<void>((resolve) => {
        resolveInit = resolve;
      }),
    }));

    const { rerender } = render(<TestComponent />);
    await waitFor(() => expect(amplitude.identify).toHaveBeenCalledTimes(1));

    amplitude.identify.mockClear();
    (amplitude.Identify as jest.Mock).mockClear();
    mockActiveModule = 'cost-management';
    rerender(<TestComponent />);
    await waitFor(() => expect(amplitude.identify).toHaveBeenCalledTimes(1));

    amplitude.identify.mockClear();
    (amplitude.Identify as jest.Mock).mockClear();
    await act(async () => {
      resolveInit?.();
      await Promise.resolve();
    });

    expect(amplitude.identify).toHaveBeenCalledTimes(1);
    const currentIdentify = (amplitude.Identify as jest.Mock).mock.results[0].value;
    expect(currentIdentify.set).toHaveBeenCalledWith('current_app', 'cost-management');
  });

  it('does not initialize autocapture in IT-less environments', () => {
    mockITLess = true;
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });

    render(<TestComponent />);

    expect(amplitude.add).not.toHaveBeenCalled();
    expect(amplitude.init).not.toHaveBeenCalled();
  });

  it('initializes both guides and autocapture when both flags are enabled', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return true;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });

    window.engagement = {
      boot: jest.fn(),
      shutdown: jest.fn(),
      forwardEvent: jest.fn(),
      setRouter: jest.fn(),
    };

    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    render(<TestComponent />);

    const script = document.getElementById('amplitude-script') as HTMLScriptElement;
    expect(script).toBeTruthy();
    expect(script.src).toContain('/module-dev-key.engagement.js');

    if (script.onload) {
      script.onload(new Event('load'));
    }

    await waitFor(() => {
      expect(window.engagement?.boot).toHaveBeenCalled();
      expect(amplitude.add).toHaveBeenCalledWith({ name: 'autocapture' });
      expect(amplitude.init).toHaveBeenCalled();
    });

    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return true;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return false;
      return true;
    });
    logSpy.mockRestore();
  });

  it('logs warning when FEO analytics section is missing', async () => {
    mockModuleDefinition = undefined;
    mockChromeModules = { chrome: { manifestLocation: '/apps/chrome/js/fed-mods.json' } };

    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    render(<TestComponent />);

    await waitFor(() =>
      expect(warnSpy).toHaveBeenCalledWith(
        'Amplitude: analytics section not found in FEO config (fed-mods.json). Amplitude will not initialize until config is available.'
      )
    );

    warnSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it('does not inject script when no keys available (FEO config missing)', async () => {
    mockModuleDefinition = undefined;
    mockChromeModules = { chrome: { manifestLocation: '/apps/chrome/js/fed-mods.json' } };

    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    render(<TestComponent />);

    // No script injected — key is undefined
    expect(document.getElementById('amplitude-script')).toBeFalsy();
    await waitFor(() => expect(errorSpy).toHaveBeenCalledWith('Amplitude key is missing or malformed:', undefined));

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it('updates current_app and current_bundle properties on navigation', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });

    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    // Start with dashboard
    mockActiveModule = 'dashboard';
    mockIsPreview = false;

    const { rerender } = render(<TestComponent />);

    await waitFor(() => {
      expect(amplitude.add).toHaveBeenCalledWith({ name: 'autocapture' });
      expect(amplitude.init).toHaveBeenCalled();
    });

    // Verify initial identify call
    await waitFor(() => {
      expect(amplitude.Identify).toHaveBeenCalled();
      const firstIdentifyInstance = (amplitude.Identify as jest.Mock).mock.results[0].value;
      expect(firstIdentifyInstance.set).toHaveBeenCalledWith('current_app', 'dashboard');
      expect(firstIdentifyInstance.set).toHaveBeenCalledWith('isBeta', false);
      expect(amplitude.identify).toHaveBeenCalledWith(firstIdentifyInstance);
    });

    // Clear mocks to track new calls
    jest.clearAllMocks();

    // Navigate to cost-management and enable preview
    mockActiveModule = 'cost-management';
    mockIsPreview = true;

    // Trigger rerender to simulate navigation
    rerender(<TestComponent />);

    // Verify identify was called again with updated properties
    await waitFor(() => {
      expect(amplitude.Identify).toHaveBeenCalled();
      const secondIdentifyInstance = (amplitude.Identify as jest.Mock).mock.results[0].value;
      expect(secondIdentifyInstance.set).toHaveBeenCalledWith('current_app', 'cost-management');
      expect(secondIdentifyInstance.set).toHaveBeenCalledWith('isBeta', true);
      expect(amplitude.identify).toHaveBeenCalledWith(secondIdentifyInstance);
    });

    // Verify init was NOT called again (SDK already initialized)
    expect(amplitude.init).not.toHaveBeenCalled();
    expect(amplitude.add).not.toHaveBeenCalled();

    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return true;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return false;
      return true;
    });
    logSpy.mockRestore();
  });

  it('handles null user gracefully during initialization', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });

    // Set user to null
    mockUser = null as any;

    render(<TestComponent />);

    // Wait a bit to ensure no initialization happens
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Verify SDK was NOT initialized with null user
    expect(amplitude.add).not.toHaveBeenCalled();
    expect(amplitude.init).not.toHaveBeenCalled();
    expect(amplitude.identify).not.toHaveBeenCalled();

    // Restore
    mockUser = DEFAULT_MOCK_USER;
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return true;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return false;
      return true;
    });
  });

  it('handles init promise rejection gracefully', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });

    // Mock init to return a rejected promise
    (amplitude.init as jest.Mock).mockReturnValue({
      promise: Promise.reject(new Error('Init failed')),
    });

    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    render(<TestComponent />);

    // Wait for promise rejection to be handled
    await waitFor(() => {
      expect(errorSpy).toHaveBeenCalledWith('Error during Amplitude SDK initialization promise', expect.any(Error));
    });

    // Verify add and init were called despite the error
    expect(amplitude.add).toHaveBeenCalledWith({ name: 'autocapture' });
    expect(amplitude.init).toHaveBeenCalled();

    errorSpy.mockRestore();

    // Restore default mock
    (amplitude.init as jest.Mock).mockReturnValue({
      promise: Promise.resolve(),
    });
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return true;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return false;
      return true;
    });
  });

  it('handles missing entitlements gracefully', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });

    // Set user with no entitlements
    mockUser = {
      ...DEFAULT_MOCK_USER,
      entitlements: undefined as any,
    };

    render(<TestComponent />);

    await waitFor(() => {
      expect(amplitude.init).toHaveBeenCalled();
      expect(amplitude.identify).toHaveBeenCalled();
    });

    // Verify identify was called but no entitlement properties were set
    const identifyInstance = (amplitude.Identify as jest.Mock).mock.results[0].value;
    const setCalls = (identifyInstance.set as jest.Mock).mock.calls;
    const entitlementCalls = setCalls.filter(([key]: [string]) => key.startsWith('entitlement_'));
    expect(entitlementCalls.length).toBe(0);

    // Restore
    mockUser = DEFAULT_MOCK_USER;
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return true;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return false;
      return true;
    });
  });

  it('handles missing email gracefully', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return true;
      return false;
    });

    // Set user with no email
    mockUser = {
      ...DEFAULT_MOCK_USER,
      identity: {
        ...DEFAULT_MOCK_USER.identity,
        user: {
          ...DEFAULT_MOCK_USER.identity.user,
          email: undefined as any,
        },
      },
    };

    render(<TestComponent />);

    await waitFor(() => {
      expect(amplitude.init).toHaveBeenCalled();
      expect(amplitude.identify).toHaveBeenCalled();
    });

    // Verify identify was called but email_domain was filtered out (undefined)
    const identifyInstance = (amplitude.Identify as jest.Mock).mock.results[0].value;
    const setCalls = (identifyInstance.set as jest.Mock).mock.calls;
    const emailDomainCall = setCalls.find(([key]: [string]) => key === 'email_domain');
    expect(emailDomainCall).toBeUndefined();

    // Restore
    mockUser = DEFAULT_MOCK_USER;
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return true;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return false;
      return true;
    });
  });

  it('does not call updateAmplitudeUserProperties before SDK is initialized', async () => {
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return false;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return false;
      return false;
    });

    // Start with dashboard
    mockActiveModule = 'dashboard';
    mockIsPreview = false;

    const { rerender } = render(<TestComponent />);

    // Navigate to cost-management (should trigger update effect)
    mockActiveModule = 'cost-management';
    mockIsPreview = true;
    rerender(<TestComponent />);

    // Wait a bit
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Verify identify was NOT called (SDK not initialized)
    expect(amplitude.identify).not.toHaveBeenCalled();

    // Restore
    (useFlag as unknown as jest.Mock).mockImplementation((flag: string) => {
      if (flag === 'platform.chrome.analytics.amplitude') return true;
      if (flag === 'platform.chrome.analytics.amplitude.autocapture') return false;
      return true;
    });
  });
});
