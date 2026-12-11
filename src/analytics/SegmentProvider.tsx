import React, { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnalyticsBrowser } from '@segment/analytics-next';
import { useFlag } from '@unleash/proxy-client-react';
import { ITLess, isProd } from '../utils/common';
import { ChromeUser } from '@redhat-cloud-services/types';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import SegmentContext from './SegmentContext';
import { resetIntegrations } from './resetIntegrations';
import { getAnalyticsUserId } from './getAnalyticsUserId';
import { shouldBlockLocalDevAnalytics } from './localDevAnalytics';
import { createDisabledSegmentClient } from './createDisabledSegmentClient';
import { getUrl } from '../hooks/useBundle';
import ChromeAuthContext from '../auth/ChromeAuthContext';
import { useAtomValue } from 'jotai';
import { activeModuleAtom, activeModuleDefinitionReadAtom } from '../state/atoms/activeModuleAtom';
import { isPreviewAtom } from '../state/atoms/releaseAtom';
import usePageEvent, { type PageEventIdentityState, getPageEventLocationKey, getPageEventOptions } from './usePageEvent';
import {
  type ColorSchemeSetting,
  type ContrastModeSetting,
  THEME_TELEMETRY_PREFERENCES_CHANGE,
  getThemeTelemetrySettings,
  waitForRenderedThemeInitialization,
} from '../utils/themeTelemetry';

type SegmentEnvs = 'dev' | 'prod';
type SegmentModules = 'acs' | 'openshift' | 'hacCore';
const INTERCOM_HASH_REQUEST_TIMEOUT_MS = 10_000;

const KEY_FALLBACK = {
  prod: 'nm7VsnYsBVJ9MqjaVInft69pAkhCXq9Q',
  dev: 'Aoak9IFNixtkZJRatfZG9cY1RHxbATW1',
};

const DEV_ENV = localStorage.getItem('chrome:analytics:dev') === 'true' || !isProd();

function getAdobeVisitorId() {
  const visitor = window?.s?.visitor;
  if (visitor) {
    return visitor.getMarketingCloudVisitorID();
  }

  return -1;
}

const getAPIKey = (env: SegmentEnvs = 'dev', module: SegmentModules, moduleAPIKey?: string, moduleAPIKeyDev?: string) => {
  // Use the appropriate key based on environment
  const envSpecificKey = env === 'prod' ? moduleAPIKey : moduleAPIKeyDev;

  return (
    envSpecificKey ||
    moduleAPIKey || // fallback to prod key if dev key not available
    {
      prod: {
        acs: '9NmgZh57uEaOW9ePKqeKjjUKE8MEqaVU',
        hacCore: 'cLLG3VVakAECyGRAUnmjRkSqGJkYlRWI',
        openshift: 'z3Ic4EtzJtHrhXfpKgViJmf2QurSxXb9',
      },
      dev: {
        acs: 'CA5jdEouFKAxwGq7X9i1b7UySMKshj1j',
        hacCore: '5SuWCF4fRqTzMD8HVsk2r1LEYsYVsHCC',
        openshift: 'A8iCO9n9Ax9ObvHBgz4hMC9htKB0AdKj',
      },
    }[env]?.[module] ||
    KEY_FALLBACK[env]
  );
};

export const emailDomain = (email = '') => (/@/g.test(email) ? email.split('@')[1].toLowerCase() : null);

const getPagePathSegment = (pathname: string, n: number) => pathname.split('/')[n] || '';

const getIdentityTraits = (
  user: ChromeUser,
  pathname: string,
  activeModule = '',
  isPreview: boolean,
  themeTelemetryDefaults: { colorSchemeSetting: ColorSchemeSetting; contrastModeSetting: ContrastModeSetting }
) => {
  const entitlements = Object.entries(user.entitlements).reduce(
    (acc, [key, entitlement]) => ({
      ...acc,
      [`entitlements_${key}`]: entitlement.is_entitled,
      [`entitlements_${key}_trial`]: entitlement.is_trial,
    }),
    {}
  );
  const email = user.identity.user?.email;
  return {
    cloud_user_id: getAnalyticsUserId(user),
    adobe_cloud_visitor_id: getAdobeVisitorId(),
    internal: user.identity.user?.is_internal ?? false,
    email_domain: emailDomain(email),
    lang: user.identity.user?.locale,
    isOrgAdmin: user.identity.user?.is_org_admin,
    currentBundle: getUrl('bundle'),
    currentApp: activeModule,
    isBeta: isPreview,
    ...(user.identity.user
      ? {
          name: `${user.identity.user.first_name} ${user.identity.user.last_name}`,
          email: `${user.identity.user.email}`,
        }
      : {}),
    ...[...Array(5)].reduce(
      (acc, _, i) => ({
        ...acc,
        [`urlSegment${i + 1}`]: getPagePathSegment(pathname, i + 1),
      }),
      {}
    ),
    ...entitlements,
    ...getThemeTelemetrySettings(themeTelemetryDefaults),
  };
};

const EnabledSegmentProvider = ({ children }: React.PropsWithChildren) => {
  const initialized = useRef(false);
  const isITLessEnv = ITLess();
  const isDisabled = localStorage.getItem('chrome:segment:disable') === 'true' || isITLessEnv;
  const disableIntegrations = localStorage.getItem('chrome:analytics:disable') === 'true' || isITLessEnv;
  const analytics = useRef<AnalyticsBrowser>(undefined);
  const analyticsLoaded = useRef(false);
  const selectedWriteKey = useRef<string | undefined>();
  const identifiedAnalytics = useRef<AnalyticsBrowser | undefined>();
  const identifiedUser = useRef<string | undefined>();
  const identityInitialization = useRef<PageEventIdentityState | undefined>(undefined);
  const resolveIdentityInitialization = useRef<() => void>(() => undefined);
  const resetIdentityInitialization = () => {
    resolveIdentityInitialization.current();
    let resolve: () => void = () => undefined;
    const promise = new Promise<void>((resolvePromise) => {
      resolve = resolvePromise;
    });
    identityInitialization.current = { promise };
    resolveIdentityInitialization.current = resolve;
  };
  if (!identityInitialization.current) {
    resetIdentityInitialization();
  }
  const lastSentLocation = useRef<string | undefined>();
  const intercomHash = useRef<string | undefined>();
  const isDarkModeEnabled = useFlag('platform.chrome.dark-mode');
  const isDarkModeSystemEnabled = useFlag('platform.chrome.dark-mode_system');
  const isHighContrastEnabled = useFlag('platform.chrome.high-contrast');
  const themeTelemetryDefaults = {
    colorSchemeSetting: (isDarkModeEnabled && isDarkModeSystemEnabled ? 'system' : 'light') as ColorSchemeSetting,
    contrastModeSetting: (isHighContrastEnabled ? 'system' : 'default') as ContrastModeSetting,
  };
  const latestThemeTelemetryDefaults = useRef(themeTelemetryDefaults);
  const { user } = useContext(ChromeAuthContext);
  const isPreview = useAtomValue(isPreviewAtom);

  const activeModule = useAtomValue(activeModuleAtom);
  const serializedUser = JSON.stringify(user);
  const activeModuleDefinition = useAtomValue(activeModuleDefinitionReadAtom);
  const moduleAPIKey = activeModuleDefinition?.analytics?.APIKey;
  const moduleAPIKeyDev = activeModuleDefinition?.analytics?.APIKeyDev;
  const { pathname, search } = useLocation();
  const moduleUpdateSequence = useRef(0);
  const latestModuleUpdate = useRef({ activeModule, serializedUser, pathname, search });
  useLayoutEffect(() => {
    latestModuleUpdate.current = { activeModule, serializedUser, pathname, search };
    latestThemeTelemetryDefaults.current = themeTelemetryDefaults;
  }, [activeModule, pathname, search, serializedUser, themeTelemetryDefaults.colorSchemeSetting, themeTelemetryDefaults.contrastModeSetting]);
  usePageEvent(analytics, { identityState: identityInitialization, lastSentLocation });

  const fetchIntercomHash = async () => {
    try {
      const { data } = await axios.get<{ data: { prod?: string; dev?: string } }>('/api/chrome-service/v1/user/intercom', {
        params: {
          // the identifier will change based on the DDIS mapping
          app: activeModule,
        },
        timeout: INTERCOM_HASH_REQUEST_TIMEOUT_MS,
      });
      // FIXME: remove after API is in prod fallback for legacy API
      if (typeof data.data === 'string') {
        return data.data;
      }
      // prod keys are used as fallback if dev does not exist for dev environment
      return isProd() ? data.data.prod : data.data.dev || data.data.prod;
    } catch (error) {
      console.error('unable to get intercom user hash');
      return undefined;
    }
  };

  // TODO: Fully remove the remaining Pendo integration code as tech debt; keep it disabled in both load paths until then.
  if (!analytics.current) {
    analytics.current = new AnalyticsBrowser();
  }

  const handleModuleUpdate = async (operation: number) => {
    const isCurrentOperation = () =>
      operation === moduleUpdateSequence.current &&
      latestModuleUpdate.current.activeModule === activeModule &&
      latestModuleUpdate.current.serializedUser === serializedUser;

    if (!isCurrentOperation()) {
      return;
    }

    if (!isDisabled && activeModule && user) {
      const newKey = getAPIKey(DEV_ENV ? 'dev' : 'prod', activeModule as SegmentModules, moduleAPIKey, moduleAPIKeyDev);
      const identityOptions = {
        context: {
          groupId: user.identity.internal?.org_id,
        },
      };
      const groupTraits = {
        name: user.identity.organization?.name,
        organization_name: user.identity.organization?.name,
        account_number: user.identity.account_number,
        account_id: user.identity.internal?.org_id,
        cloud_org_id: user.identity.internal?.org_id,
        cloud_ebs_id: user.identity.account_number,
        email_domain: emailDomain(user.identity.user?.email),
      };
      if (selectedWriteKey.current !== newKey) {
        analytics.current = AnalyticsBrowser.load(
          { writeKey: newKey },
          {
            initialPageview: false,
            disableClientPersistence: true,
            integrations: { All: !isITLessEnv && !disableIntegrations, Pendo: false },
          }
        );
        selectedWriteKey.current = newKey;
        resetIntegrations(analytics.current);
      }
      if (!initialized.current && analytics.current) {
        const fetchedIntercomHash = await fetchIntercomHash();
        if (!isCurrentOperation()) {
          return;
        }
        await waitForRenderedThemeInitialization();
        if (!isCurrentOperation()) {
          return;
        }
        const currentLocation = latestModuleUpdate.current;
        intercomHash.current = fetchedIntercomHash;
        // integration config based on https://app.intercom.com/a/apps/thyhluqp/settings/identity-verification/web
        analytics.current.identify(
          getAnalyticsUserId(user),
          getIdentityTraits(user, currentLocation.pathname, activeModule, isPreview, latestThemeTelemetryDefaults.current),
          {
            ...identityOptions,
            ...(intercomHash.current
              ? {
                  integrations: {
                    Intercom: { user_hash: intercomHash.current },
                  },
                }
              : {}),
          }
        );
        analytics.current.group(user.identity.internal?.org_id, groupTraits);
        identifiedAnalytics.current = analytics.current;
        identifiedUser.current = serializedUser;
        analytics.current.page(...getPageEventOptions({ pathname: currentLocation.pathname, search: currentLocation.search, user }));
        lastSentLocation.current = getPageEventLocationKey(currentLocation.pathname, currentLocation.search);
        initialized.current = true;
        resolveIdentityInitialization.current();
      } else if (initialized.current && !isDisabled && analytics.current) {
        if (identifiedAnalytics.current !== analytics.current || identifiedUser.current !== serializedUser) {
          resetIdentityInitialization();
          const fetchedIntercomHash = await fetchIntercomHash();
          if (!isCurrentOperation()) {
            return;
          }
          const currentLocation = latestModuleUpdate.current;
          intercomHash.current = fetchedIntercomHash;
          // integration config based on https://app.intercom.com/a/apps/thyhluqp/settings/identity-verification/web
          analytics.current.identify(
            getAnalyticsUserId(user),
            getIdentityTraits(user, currentLocation.pathname, activeModule, isPreview, latestThemeTelemetryDefaults.current),
            {
              ...identityOptions,
              ...(intercomHash.current
                ? {
                    integrations: {
                      Intercom: { user_hash: intercomHash.current },
                    },
                  }
                : {}),
            }
          );
          analytics.current.group(user.identity.internal?.org_id, groupTraits);
          identifiedAnalytics.current = analytics.current;
          identifiedUser.current = serializedUser;
          resolveIdentityInitialization.current();
        } else {
          // A newer operation may have superseded an identity update and restored the
          // already identified user. Release any Page events waiting on that update.
          resolveIdentityInitialization.current();
        }
      }
    }
  };

  useEffect(() => {
    const operation = ++moduleUpdateSequence.current;
    void handleModuleUpdate(operation);
    return () => {
      if (moduleUpdateSequence.current === operation) {
        moduleUpdateSequence.current += 1;
      }
    };
    // need the json stringify to prevent the effect from running on every user update if not necessary
  }, [activeModule, serializedUser]);

  useEffect(() => {
    const updateThemeTraits = () => {
      if (
        !initialized.current ||
        isDisabled ||
        !user ||
        !analytics.current ||
        identifiedAnalytics.current !== analytics.current ||
        identifiedUser.current !== serializedUser
      ) {
        return;
      }
      const currentLocation = latestModuleUpdate.current;
      analytics.current.identify(
        getAnalyticsUserId(user),
        getIdentityTraits(user, currentLocation.pathname, currentLocation.activeModule, isPreview, themeTelemetryDefaults),
        {
          context: {
            groupId: user.identity.internal?.org_id,
          },
          ...(intercomHash.current ? { integrations: { Intercom: { user_hash: intercomHash.current } } } : {}),
        }
      );
    };

    window.addEventListener(THEME_TELEMETRY_PREFERENCES_CHANGE, updateThemeTraits);
    return () => window.removeEventListener(THEME_TELEMETRY_PREFERENCES_CHANGE, updateThemeTraits);
  }, [activeModule, isDisabled, isPreview, serializedUser, themeTelemetryDefaults.colorSchemeSetting, themeTelemetryDefaults.contrastModeSetting, user]);

  /**
   * This needs to happen in a condition and during first valid render!
   * To avoid recreating the buffered instance on each render, but provide the full API before the first sucesfull mount.
   * Also, wait for the user to be logged in to prevent anonymous events
   */
  if (user && analytics.current && activeModule && !analyticsLoaded.current) {
    analyticsLoaded.current = true;
    const writeKey = getAPIKey(DEV_ENV ? 'dev' : 'prod', activeModule as SegmentModules, moduleAPIKey, moduleAPIKeyDev);
    analytics.current.load(
      {
        cdnURL: '/connections/cdn',
        writeKey,
      },
      {
        initialPageview: false,
        disableClientPersistence: true,
        integrations: {
          All: !disableIntegrations,
          Pendo: false,
          'Segment.io': {
            apiHost: document.location.host + '/connections/api/v1',
          },
        },
      }
    );
    selectedWriteKey.current = writeKey;
    resetIntegrations(analytics.current);
  }

  return (
    <SegmentContext.Provider
      value={{
        ready: true,
        analytics: analytics.current,
      }}
    >
      {children}
    </SegmentContext.Provider>
  );
};

const DisabledSegmentProvider = ({ children }: React.PropsWithChildren) => {
  const [analytics] = useState(createDisabledSegmentClient);
  const noSegment = useRef<AnalyticsBrowser>();
  // Preserve the non-Segment pageBottom hook without starting Segment identity or page events.
  usePageEvent(noSegment);
  useEffect(() => resetIntegrations(analytics), [analytics]);

  return <SegmentContext.Provider value={{ ready: true, analytics }}>{children}</SegmentContext.Provider>;
};

const SegmentProvider = ({ children }: React.PropsWithChildren) => {
  // Apply local-dev opt-in changes on the next mount to avoid remounting the app subtree.
  const [blocked] = useState(shouldBlockLocalDevAnalytics);
  const Provider = blocked ? DisabledSegmentProvider : EnabledSegmentProvider;
  return <Provider>{children}</Provider>;
};

export default SegmentProvider;
