import { initializeVisibilityFunctions } from '../utils/VisibilitySingleton';
import { type CreateChromeContextConfig, createChromeContext } from './create-chrome';
import { ChromeUser } from '@redhat-cloud-services/types';
import { ChromeAuthContextValue } from '../auth/ChromeAuthContext';
import { AxiosResponse } from 'axios';
import { OfflineTokenResponse } from '../auth/offline';
import { AnalyticsBrowser } from '@segment/analytics-next';
import QuickStartCatalog from '../components/QuickStart/QuickStartCatalog';
import { tenantDocumentTitleAtom } from '../state/atoms/pageAtom';
import chromeStore from '../state/chromeStore';
import { selectedTagsAtom } from '../state/atoms/globalFilterAtom';

jest.mock('@scalprum/core', () => {
  return {
    __esModule: true,
    initSharedScope: jest.fn(),
    getSharedScope: jest.fn().mockReturnValue({}),
  };
});

jest.mock('../auth/fetchPermissions');

const mockUser: ChromeUser = {
  entitlements: {},
  identity: {
    org_id: '1234',
    type: 'User',
    account_number: '1234',
    user: {
      is_active: true,
      is_org_admin: true,
      is_internal: true,
      locale: 'en_US',
      username: 'test-user',
      email: '',
      first_name: 'John',
      last_name: 'Doe',
    },
  },
};

describe('create chrome', () => {
  const chromeAuthMock: ChromeAuthContextValue = {
    ssoUrl: '',
    doOffline() {
      return Promise.resolve();
    },
    getOfflineToken() {
      return Promise.resolve({
        data: {
          access_token: 'string',
          expires_in: 0,
          id_token: 'string',
          'not-before-policy': 0,
          refresh_expires_in: 0,
          refresh_token: 'string',
          scope: 'string',
          session_state: 'string',
          token_type: 'string',
        },
      } as AxiosResponse<OfflineTokenResponse>);
    },
    getToken() {
      return Promise.resolve('string');
    },
    getRefreshToken() {
      return Promise.resolve('string');
    },
    getUser() {
      return Promise.resolve(mockUser);
    },
    reAuthWithScopes() {
      return Promise.resolve();
    },
    login() {
      return Promise.resolve();
    },
    loginAllTabs() {
      return;
    },
    logout() {
      return;
    },
    logoutAllTabs() {
      return;
    },
    ready: true,
    token: 'string',
    refreshToken: 'string',
    tokenExpires: 0,
    user: mockUser,
    forceRefresh() {
      return Promise.resolve();
    },
    loginSilent: () => {
      return Promise.resolve();
    },
  };

  const chromeContextOptionsMock = {
    addWsEventListener: jest.fn(),
    // getUser: () => Promise.resolve(mockUser),
    chromeAuth: chromeAuthMock,
    analytics: new AnalyticsBrowser(),
    helpTopics: {
      addHelpTopics: jest.fn(),
      closeHelpTopic: jest.fn(),
      disableTopics: jest.fn(),
      enableTopics: jest.fn(),
      setActiveTopic: jest.fn(),
    },
    isPreview: false,
    quickstartsAPI: {
      Catalog: QuickStartCatalog,
      set() {
        return;
      },
      toggle() {
        return;
      },
      activateQuickstart() {
        return Promise.resolve();
      },
      version: 2,
    },
    setPageMetadata: jest.fn(),
    useGlobalFilter: jest.fn(),
    registerModule: jest.fn(),
    addNavListener: jest.fn(),
    deleteNavListener: jest.fn(),
    locale: 'en',
    feoMessages: {},
  } satisfies CreateChromeContextConfig;
  beforeAll(() => {
    const mockAuthMethods = {
      getUser: () => Promise.resolve(mockUser),
      getToken: () => Promise.resolve('mocked-token'),
      getUserPermissions: () => Promise.resolve([]),
      isPreview: false,
    };
    initializeVisibilityFunctions(mockAuthMethods);
  });

  it('should create chrome instance', () => {
    const chrome = createChromeContext(chromeContextOptionsMock);
    expect(chrome).toEqual(expect.any(Object));
  });

  it('exposes the resolved locale without a language alias', () => {
    const chrome = createChromeContext({ ...chromeContextOptionsMock, locale: 'fr' });
    expect(chrome).toHaveProperty('locale', 'fr');
    expect(chrome).not.toHaveProperty('language');
  });

  it('notifies a global filter listener once even if the Chrome API is recreated', () => {
    const chrome = createChromeContext(chromeContextOptionsMock);
    const callback = jest.fn();
    const unsubscribe = chrome.on('GLOBAL_FILTER_UPDATE', callback);
    const originalTags = chromeStore.get(selectedTagsAtom);

    try {
      createChromeContext({ ...chromeContextOptionsMock, locale: 'fr' });
      const selectedTags = { group: { example: true } };
      chromeStore.set(selectedTagsAtom, selectedTags);

      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith({ data: selectedTags });
    } finally {
      unsubscribe?.();
      chromeStore.set(selectedTagsAtom, originalTags);
    }
  });

  it('keeps other global filter listeners active when a tenant unsubscribes', () => {
    const chrome = createChromeContext(chromeContextOptionsMock);
    const first = jest.fn();
    const second = jest.fn();
    const unsubscribeFirst = chrome.on('GLOBAL_FILTER_UPDATE', first);
    const unsubscribeSecond = chrome.on('GLOBAL_FILTER_UPDATE', second);
    const originalTags = chromeStore.get(selectedTagsAtom);

    try {
      unsubscribeFirst?.();
      const selectedTags = { group: { example: true } };
      chromeStore.set(selectedTagsAtom, selectedTags);
      expect(first).not.toHaveBeenCalled();
      expect(second).toHaveBeenCalledTimes(1);
      expect(second).toHaveBeenCalledWith({ data: selectedTags });

      unsubscribeSecond?.();
      chromeStore.set(selectedTagsAtom, {});
      expect(second).toHaveBeenCalledTimes(1);
    } finally {
      unsubscribeFirst?.();
      unsubscribeSecond?.();
      chromeStore.set(selectedTagsAtom, originalTags);
    }
  });

  it('shares a lazy global filter store subscription and releases it after the last listener leaves', () => {
    const originalTags = chromeStore.get(selectedTagsAtom);
    const subscribe = chromeStore.sub.bind(chromeStore);
    const storeUnsubscribes: jest.Mock<void, []>[] = [];
    // Use the real Jotai store: a removed tenant callback can hide a leaked store subscription.
    const subSpy = jest.spyOn(chromeStore, 'sub').mockImplementation((atom, listener) => {
      const unsubscribe = subscribe(atom, listener);
      if (atom !== selectedTagsAtom) {
        return unsubscribe;
      }
      const trackedUnsubscribe = jest.fn(unsubscribe);
      storeUnsubscribes.push(trackedUnsubscribe);
      return trackedUnsubscribe;
    });
    const callback = jest.fn();
    const tenantUnsubscribes: Array<(() => void) | undefined> = [];
    const register = (chrome: ReturnType<typeof createChromeContext>) => {
      const unsubscribe = chrome.on('GLOBAL_FILTER_UPDATE', callback);
      tenantUnsubscribes.push(unsubscribe);
      return unsubscribe;
    };

    try {
      const chrome = createChromeContext(chromeContextOptionsMock);
      expect(storeUnsubscribes).toHaveLength(0);

      const first = register(chrome);
      expect(storeUnsubscribes).toHaveLength(1);
      const updatedChrome = createChromeContext({ ...chromeContextOptionsMock, locale: 'fr' });
      const second = register(updatedChrome);
      expect(storeUnsubscribes).toHaveLength(1);
      const [stopInitialSubscription] = storeUnsubscribes;

      first?.();
      expect(stopInitialSubscription).not.toHaveBeenCalled();
      second?.();
      expect(stopInitialSubscription).toHaveBeenCalledTimes(1);

      const third = register(updatedChrome);
      expect(storeUnsubscribes).toHaveLength(2);
      const [, stopRestartedSubscription] = storeUnsubscribes;
      // Repeated cleanup from the old registration must not affect the new one.
      second?.();
      expect(stopRestartedSubscription).not.toHaveBeenCalled();
      expect(callback).not.toHaveBeenCalled();

      const selectedTags = { group: { restarted: true } };
      chromeStore.set(selectedTagsAtom, selectedTags);
      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith({ data: selectedTags });

      third?.();
      expect(stopRestartedSubscription).toHaveBeenCalledTimes(1);
    } finally {
      tenantUnsubscribes.forEach((unsubscribe) => unsubscribe?.());
      subSpy.mockRestore();
      chromeStore.set(selectedTagsAtom, originalTags);
    }
  });

  // Tenant apps call these from effects and callbacks, outside a React render.
  it('serves getBundleData and updateDocumentTitle outside a React render', () => {
    const chrome = createChromeContext(chromeContextOptionsMock);
    expect(chrome.getBundleData()).toEqual({ bundleId: 'landing', bundleTitle: 'Home' });
    chrome.updateDocumentTitle('Roles');
    expect(document.title).toBe('Roles | Home');
    const owner = { pathname: '/', title: 'Roles', noSuffix: undefined };
    expect(chromeStore.get(tenantDocumentTitleAtom)).toEqual(owner);
    chrome.updateDocumentTitle();
    expect(chromeStore.get(tenantDocumentTitleAtom)).toEqual(owner);
  });

  it('should postpone getUserPermissions resolve, after chrome cache is initialized', async () => {
    const promiseSpy = jest.fn();
    expect.assertions(1);
    const { getUserPermissions } = createChromeContext(chromeContextOptionsMock);
    await getUserPermissions(promiseSpy as unknown as string);
    expect(promiseSpy).toHaveBeenCalledWith('mocked-user-permissions');
  });
});
