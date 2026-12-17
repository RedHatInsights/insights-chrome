import { createFetchPermissionsWatcher } from '../auth/fetchPermissions';
import { AddChromeWsEventListener, AppNavigationCB, ChromeAPI, GenericCB } from '@redhat-cloud-services/types';
import { AnalyticsBrowser } from '@segment/analytics-next';
import Cookies from 'js-cookie';
import { ITLess, getEnv, getEnvDetails, isProd, updateDocumentTitle } from '../utils/common';
import { createSupportCase } from '../utils/createCase';
import debugFunctions from '../utils/debugFunctions';
import { flatTags } from '../components/GlobalFilter/globalFilterApi';
import { PUBLIC_EVENTS } from '../utils/consts';
import { clearAnsibleTrialFlag, isAnsibleTrialFlagActive, setAnsibleTrialFlag } from '../utils/isAnsibleTrialFlagActive';
import chromeHistory from '../utils/chromeHistory';
import { searchAPI } from '../utils/searchAPI';
import { FlagTagsFilter } from '../@types/types';
import { bundleMapping, getBundleData, getUrl } from '../hooks/useBundle';
import { warnDuplicatePkg } from './warnDuplicatePackages';
import { getVisibilityFunctions } from '../utils/VisibilitySingleton';
import { ChromeAuthContextValue } from '../auth/ChromeAuthContext';
import qe from '../utils/iqeEnablement';
import { RegisterModulePayload } from '../state/atoms/chromeModuleAtom';
import requestPdf from '../pdf/requestPdf';
import chromeStore from '../state/chromeStore';
import { isFeedbackModalOpenAtom } from '../state/atoms/feedbackModalAtom';
import { feoMessagesAtom } from '../state/atoms/feoLocaleAtom';
import { usePendoFeedback } from '../components/Feedback';
import { NavListener, activeAppAtom } from '../state/atoms/activeAppAtom';
import { isDebuggerEnabledAtom } from '../state/atoms/debuggerModalatom';
import { appActionAtom, pageObjectIdAtom, tenantDocumentTitleAtom } from '../state/atoms/pageAtom';
import { drawerPanelContentAtom } from '../state/atoms/drawerPanelContentAtom';
import { ScalprumComponentProps } from '@scalprum/react-core';
import { notificationDrawerExpandedAtom } from '../state/atoms/notificationDrawerAtom';
import { computeDrawerToggle } from './computeDrawerToggle';
import { TagRegisteredWith, globalFilterHiddenAtom, globalFilterScopeAtom, selectedTagsAtom } from '../state/atoms/globalFilterAtom';

// Global event listeners registry for PUBLIC_EVENTS
const eventListeners = new Map<string, Map<string, GenericCB>>();

export type CreateChromeContextConfig = {
  useGlobalFilter: (callback: (selectedTags?: FlagTagsFilter) => any) => ReturnType<typeof callback>;
  setPageMetadata: (pageOptions: any) => any;
  analytics: AnalyticsBrowser;
  quickstartsAPI: ChromeAPI['quickStarts'];
  helpTopics: ChromeAPI['helpTopics'];
  chromeAuth: ChromeAuthContextValue;
  registerModule: (payload: RegisterModulePayload) => void;
  isPreview: boolean;
  addNavListener: (cb: NavListener) => number;
  deleteNavListener: (id: number) => void;
  addWsEventListener: AddChromeWsEventListener;
  /** Resolved console locale exposed as `chrome.locale`: one of the supported catalog IDs, or `'en'` while the language-detection flag is off. */
  locale: string;
};

export const createChromeContext = ({
  useGlobalFilter,
  setPageMetadata,
  analytics,
  quickstartsAPI,
  helpTopics,
  registerModule,
  chromeAuth,
  isPreview,
  addNavListener,
  deleteNavListener,
  addWsEventListener,
  locale,
}: CreateChromeContextConfig): ChromeAPI => {
  const fetchPermissions = createFetchPermissionsWatcher(chromeAuth.getUser);
  const visibilityFunctions = getVisibilityFunctions();

  // Function to dispatch GLOBAL_FILTER_UPDATE events
  const dispatchGlobalFilterUpdate = (data: FlagTagsFilter) => {
    const listeners = eventListeners.get('GLOBAL_FILTER_UPDATE');
    if (listeners) {
      listeners.forEach((callback) => {
        try {
          callback({ data });
        } catch (error) {
          console.error('Error in GLOBAL_FILTER_UPDATE callback:', error);
        }
      });
    }
  };

  // Set up global filter event dispatching
  let globalFilterUnsubscribe: (() => void) | null = null;
  if (!globalFilterUnsubscribe) {
    globalFilterUnsubscribe = chromeStore.sub(selectedTagsAtom, () => {
      const selectedTags = chromeStore.get(selectedTagsAtom);
      dispatchGlobalFilterUpdate(selectedTags);
    });
  }

  const actions = {
    appAction: (action: string) => chromeStore.set(appActionAtom, action),
    appObjectId: (objectId: string) => chromeStore.set(pageObjectIdAtom, objectId),
    appNavClick: (item: string) => chromeStore.set(activeAppAtom, item),
    globalFilterScope: (scope: string) => {
      chromeStore.set(globalFilterScopeAtom, scope as TagRegisteredWith[number] | undefined);
      return { type: '@@chrome/global-filter-scope', payload: scope };
    },
    registerModule: (module: string, manifest?: string) => registerModule({ module, manifest }),
    removeGlobalFilter: (isHidden: boolean) => {
      console.error('`removeGlobalFilter` is deprecated. Use `hideGlobalFilter` instead.');
      chromeStore.set(globalFilterHiddenAtom, isHidden);
      return { type: '@@chrome/global-filter-toggle', payload: { isHidden } };
    },
  };

  const drawerActions = {
    setDrawerPanelContent: (data: ScalprumComponentProps) => chromeStore.set(drawerPanelContentAtom, data),
    toggleDrawerPanel: () => chromeStore.set(notificationDrawerExpandedAtom, (prev) => !prev),
    toggleDrawerContent: (data: ScalprumComponentProps) => {
      const isOpened = chromeStore.get(notificationDrawerExpandedAtom);
      const currentContent = chromeStore.get(drawerPanelContentAtom);
      const { futureOpened, nextContent } = computeDrawerToggle(currentContent, isOpened, data);
      chromeStore.set(drawerPanelContentAtom, nextContent);
      chromeStore.set(notificationDrawerExpandedAtom, futureOpened);
    },
  };

  const on = (type: keyof typeof PUBLIC_EVENTS | 'APP_NAVIGATION', callback: AppNavigationCB | GenericCB) => {
    if (type === 'APP_NAVIGATION') {
      const listenerId = addNavListener(callback);
      return () => deleteNavListener(listenerId);
    }

    if (type === 'GLOBAL_FILTER_UPDATE') {
      // Create a unique ID for this listener
      const listenerId = crypto.randomUUID();

      // Initialize event listeners map for this event type if it doesn't exist
      if (!eventListeners.has('GLOBAL_FILTER_UPDATE')) {
        eventListeners.set('GLOBAL_FILTER_UPDATE', new Map());
      }

      // Add the callback to the listeners (cast to GenericCB for GLOBAL_FILTER_UPDATE)
      eventListeners.get('GLOBAL_FILTER_UPDATE')!.set(listenerId, callback as GenericCB);

      // Return unsubscribe function
      return () => {
        const listeners = eventListeners.get('GLOBAL_FILTER_UPDATE');
        if (listeners) {
          listeners.delete(listenerId);
        }
      };
    }

    if (!Object.prototype.hasOwnProperty.call(PUBLIC_EVENTS, type)) {
      throw new Error(`Unknown event type: ${type}`);
    }
  };

  // Tenants call this from effects and callbacks, so read the store, not a hook.
  const updateLocalizedDocumentTitle = (title?: string, noSuffix?: boolean) => {
    if (typeof title === 'string') {
      chromeStore.set(tenantDocumentTitleAtom, { pathname: window.location.pathname, title, noSuffix });
    }
    updateDocumentTitle(title, noSuffix, chromeStore.get(feoMessagesAtom));
  };

  const identifyApp = (_data: any, appTitle?: string, noSuffix?: boolean) => {
    updateLocalizedDocumentTitle(appTitle, noSuffix);
    return Promise.resolve();
  };

  const isITLessEnv = ITLess();

  const api: ChromeAPI & { locale: string } = {
    ...actions,
    addWsEventListener,
    auth: {
      getRefreshToken: chromeAuth.getRefreshToken,
      getToken: chromeAuth.getToken,
      getUser: chromeAuth.getUser,
      logout: chromeAuth.logout,
      login: chromeAuth.login,
      doOffline: chromeAuth.doOffline,
      getOfflineToken: chromeAuth.getOfflineToken,
      token: chromeAuth.token,
      refreshToken: chromeAuth.refreshToken,
      qe: {
        ...qe,
        init: () =>
          qe.init(chromeStore, {
            current: {
              user: { access_token: chromeAuth.token },
              signinRedirect: () => chromeAuth.login(),
              signinSilent: () => chromeAuth.loginSilent(),
            },
          }),
      },
      reAuthWithScopes: chromeAuth.reAuthWithScopes,
    } as any,
    initialized: true,
    isProd,
    forceDemo: () => Cookies.set('cs_demo', 'true'),
    getBundle: () => getUrl('bundle'),
    getBundleData: () => getBundleData(chromeStore.get(feoMessagesAtom)),
    getApp: () => getUrl('app'),
    getEnvironment: () => getEnv(),
    getEnvironmentDetails: () => {
      let environment = getEnvDetails();
      if (environment && chromeAuth.ssoUrl) {
        environment.sso = chromeAuth.ssoUrl;
      } else {
        environment = {
          url: [],
          portal: 'undefined',
          sso: chromeAuth.ssoUrl,
        };
      }
      return environment;
    },
    getAvailableBundles: () => Object.entries(bundleMapping).map(([key, value]) => ({ id: key, title: value })),
    createCase: (options?: any) => chromeAuth.getUser().then((user) => createSupportCase(user!.identity, chromeAuth.token, options)),
    getUserPermissions: async (app = '', bypassCache?: boolean) => {
      const token = await chromeAuth.getToken();
      return fetchPermissions(token, app, bypassCache);
    },
    identifyApp,
    hideGlobalFilter: (isHidden: boolean) => {
      chromeStore.set(globalFilterHiddenAtom, isHidden);
    },
    isBeta: () => isPreview,
    isChrome2: true,
    locale,
    enable: debugFunctions,
    isDemo: () => Boolean(Cookies.get('cs_demo')),
    isPenTest: () => Boolean(Cookies.get('x-rh-insights-pentest')),
    mapGlobalFilter: flatTags,
    navigation: () => console.error("Don't use insights.chrome.navigation, it has been deprecated!"),
    updateDocumentTitle: updateLocalizedDocumentTitle,
    visibilityFunctions,
    on,
    experimentalApi: true,
    isFedramp: isITLessEnv,
    usePendoFeedback,
    segment: {
      setPageMetadata,
    },
    toggleFeedbackModal: (isOpen: boolean) => {
      chromeStore.set(isFeedbackModalOpenAtom, isOpen);
    },
    enableDebugging: () => {
      chromeStore.set(isDebuggerEnabledAtom, true);
    },
    toggleDebuggerModal: (isOpen: boolean) => {
      chromeStore.set(isDebuggerEnabledAtom, isOpen);
    },
    // FIXME: Update types once merged
    quickStarts: quickstartsAPI as unknown as ChromeAPI['quickStarts'],
    helpTopics,
    clearAnsibleTrialFlag,
    isAnsibleTrialFlagActive,
    setAnsibleTrialFlag,
    // FIXME: get rid of these anys
    chromeHistory: chromeHistory as any,
    analytics: analytics! as any,
    // FIXME: Update types once merged
    useGlobalFilter: useGlobalFilter as unknown as ChromeAPI['useGlobalFilter'],
    init: () => {
      console.error(
        `Calling deprecated "chrome.init function"! Please remove the function call from your code. Functions "on" and "updateDocumentTitle" are directly accessible from "useChrome" hook.`
      );
      return {
        on,
        updateDocumentTitle: updateLocalizedDocumentTitle,
        identifyApp,
      };
    },
    $internal: {
      // Not supposed to be used by tenants
      forceAuthRefresh: chromeAuth.forceRefresh,
    },
    enablePackagesDebug: () => warnDuplicatePkg(),
    requestPdf: (options) => requestPdf(options, chromeAuth.getRefreshToken, locale),
    drawerActions,
    search: searchAPI,
  };

  return api;
};
