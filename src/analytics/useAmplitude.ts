import { useFlag } from '@unleash/proxy-client-react';
import { useNavigate } from 'react-router-dom';
import { useCallback, useContext, useEffect, useLayoutEffect, useRef } from 'react';
import { useSegment } from './useSegment';
import { ITLess, isProd } from '../utils/common';
import { useAtomValue } from 'jotai';
import { activeModuleAtom, activeModuleDefinitionReadAtom } from '../state/atoms/activeModuleAtom';
import { chromeModulesAtom } from '../state/atoms/chromeModuleAtom';
import { isPreviewAtom } from '../state/atoms/releaseAtom';
import * as amplitude from '@amplitude/analytics-browser';
import { autocapturePlugin } from '@amplitude/plugin-autocapture-browser';
import ChromeAuthContext from '../auth/ChromeAuthContext';
import { getUrl } from '../hooks/useBundle';
import { getAnalyticsUserId } from './getAnalyticsUserId';
import { shouldBlockLocalDevAnalytics } from './localDevAnalytics';
import type { ChromeUser } from '@redhat-cloud-services/types';

type OidcUserIdentity = {
  accountId?: string;
  organizationId?: string;
  type?: string;
  username?: string;
};

const getOidcUserIdentity = (user: ChromeUser): OidcUserIdentity => ({
  accountId: getAnalyticsUserId(user),
  organizationId: user.identity.org_id,
  type: user.identity.type,
  username: user.identity.user?.username,
});

const isDifferentOidcUser = (previous: OidcUserIdentity | undefined, current: OidcUserIdentity) => {
  if (!previous) {
    return false;
  }

  // Use OIDC username, organization, and type when either account ID is missing.
  if (previous.accountId && current.accountId) {
    return previous.accountId !== current.accountId;
  }

  if (!previous.username || !current.username) {
    return false;
  }

  return previous.username !== current.username || previous.organizationId !== current.organizationId || previous.type !== current.type;
};

function useAmplitude() {
  const amplitudeAdded = useRef(false);
  const engagementBootedUserId = useRef<string>();
  const engagementBootInProgress = useRef(false);
  const amplitudeSdkInitialized = useRef(false);
  const amplitudeUserId = useRef<string | undefined>(undefined);
  const amplitudeOidcUser = useRef<OidcUserIdentity>();
  const amplitudeIdentityVersion = useRef(0);
  const configWarningLogged = useRef(false);
  const enableAmplitude = useFlag('platform.chrome.analytics.amplitude');
  const enableAmplitudeAutocapture = useFlag('platform.chrome.analytics.amplitude.autocapture');
  const { analytics, ready } = useSegment();
  const analyticsRef = useRef(analytics);
  const handlerAnalyticsRef = useRef<typeof analytics | null>(null);
  const navigate = useNavigate();
  const forwardHandlerRef = useRef<((event: string, properties: Record<string, unknown>) => void) | null>(null);
  const activeModuleDefinition = useAtomValue(activeModuleDefinitionReadAtom);
  const chromeModules = useAtomValue(chromeModulesAtom);
  const activeModule = useAtomValue(activeModuleAtom);
  const isPreview = useAtomValue(isPreviewAtom);
  const { user } = useContext(ChromeAuthContext);
  // Use stable scalar from user object to avoid effect re-runs on every render
  const userAccountNumber = user?.identity?.account_number;
  const userAccountId = user ? getAnalyticsUserId(user) : undefined;

  useLayoutEffect(() => {
    analyticsRef.current = analytics;
  }, [analytics]);

  // Chrome-level analytics config from FEO (fed-mods.json analytics section)
  const chromeAnalytics = chromeModules['chrome']?.analytics;

  // Engagement keys: module-specific key takes priority, then chrome FEO config
  const moduleKeyProd = activeModuleDefinition?.analytics?.amplitude?.APIKey;
  const moduleKeyDev = activeModuleDefinition?.analytics?.amplitude?.APIKeyDev;
  const moduleKey = isProd() ? moduleKeyProd : moduleKeyDev;
  const chromeEngagementKey = isProd() ? chromeAnalytics?.APIKey : chromeAnalytics?.APIKeyDev;
  const keyToUse = moduleKey || chromeEngagementKey;

  // Autocapture keys: chrome FEO config
  const autocaptureKeyToUse = isProd() ? chromeAnalytics?.autocaptureAPIKey : chromeAnalytics?.autocaptureAPIKeyDev;

  // Warn once if FEO analytics config is missing expected keys
  useEffect(() => {
    if (configWarningLogged.current) {
      return;
    }
    // Only warn once chromeModules have been loaded (chrome entry exists)
    if (!chromeModules['chrome']) {
      return;
    }
    configWarningLogged.current = true;
    if (!chromeAnalytics) {
      console.warn('Amplitude: analytics section not found in FEO config (fed-mods.json). Amplitude will not initialize until config is available.');
      return;
    }
    if (!chromeAnalytics.APIKey || !chromeAnalytics.APIKeyDev) {
      console.warn('Amplitude: engagement API keys (APIKey/APIKeyDev) not found in FEO config (fed-mods.json analytics section).');
    }
    if (!chromeAnalytics.autocaptureAPIKey || !chromeAnalytics.autocaptureAPIKeyDev) {
      console.warn('Amplitude: autocapture API keys (autocaptureAPIKey/autocaptureAPIKeyDev) not found in FEO config (fed-mods.json analytics section).');
    }
  }, [chromeModules, chromeAnalytics]);

  const detachAnalyticsHandlers = function () {
    const handlerAnalytics = handlerAnalyticsRef.current;
    if (typeof handlerAnalytics?.off === 'function' && forwardHandlerRef.current) {
      handlerAnalytics.off('track', forwardHandlerRef.current);
      handlerAnalytics.off('page', forwardHandlerRef.current);
    }
    forwardHandlerRef.current = null;
    handlerAnalyticsRef.current = null;
  };

  // Build and send enriched user properties via identify()
  // useCallback ensures fresh captures of activeModule/isPreview/user on each call
  const sendIdentifyEvent = useCallback(() => {
    if (!user) {
      return;
    }

    // Build enriched user properties from ChromeUser context
    // Property names match Segment conventions (camelCase for booleans, snake_case for IDs)
    const userProperties: Record<string, unknown> = {
      // REQUIRED: User context - matches Segment property names
      // Default to false if undefined to ensure property is always present
      internal: user.identity.user?.is_internal ?? false,

      // STRETCH GOALS: Additional high-value properties
      isBeta: isPreview,
      isOrgAdmin: user.identity.user?.is_org_admin,
      org_id: user.identity.internal?.org_id,

      // Additional organization context
      account_id: user.identity.internal?.account_id,
      account_number: user.identity.account_number,

      // Additional user context
      locale: user.identity.user?.locale,
      email_domain: user.identity.user?.email ? user.identity.user.email.split('@')[1]?.toLowerCase() : undefined,

      // Application context
      current_bundle: getUrl('bundle'),
      current_app: activeModule,

      // Entitlements (NOTE: unbounded enumeration - payload grows with entitlement count)
      ...Object.entries(user.entitlements || {}).reduce(
        (acc, [key, entitlement]) => ({
          ...acc,
          [`entitlement_${key}`]: entitlement.is_entitled,
          [`entitlement_${key}_trial`]: entitlement.is_trial,
        }),
        {}
      ),
    };

    // Filter out undefined values
    const filteredUserProperties = Object.fromEntries(Object.entries(userProperties).filter(([, value]) => value !== undefined));

    if (Object.keys(filteredUserProperties).length > 0) {
      const identifyEvent = new amplitude.Identify();
      Object.entries(filteredUserProperties).forEach(([key, value]) => {
        // Type assertion: we've already filtered out undefined, value is a valid property type
        identifyEvent.set(key, value as string | number | boolean | string[] | number[]);
      });
      amplitude.identify(identifyEvent);
    } else {
      console.warn('No user properties to set for Amplitude autocapture');
    }
  }, [user, activeModule, isPreview]);
  const sendIdentifyEventRef = useRef(sendIdentifyEvent);
  useLayoutEffect(() => {
    sendIdentifyEventRef.current = sendIdentifyEvent;
  }, [sendIdentifyEvent]);

  // Initialize the Amplitude SDK once
  // useCallback with sendIdentifyEvent dep ensures we call the latest version
  const initializeAmplitudeAutocapture = useCallback(() => {
    if (!enableAmplitudeAutocapture || amplitudeSdkInitialized.current || !ready || !user || ITLess() || shouldBlockLocalDevAnalytics()) {
      return;
    }

    // Validate API key before initialization
    if (typeof autocaptureKeyToUse !== 'string' || autocaptureKeyToUse.length <= 0) {
      console.error('Amplitude autocapture key is missing or malformed:', autocaptureKeyToUse);
      return;
    }

    // Set flag immediately to prevent re-entrancy during async initialization
    amplitudeSdkInitialized.current = true;

    try {
      // Keep the account ID aligned with Segment, but let Amplitude manage its own device ID.
      // Do not wait for Segment's global ready callback; unrelated integrations can block it.
      amplitude.add(autocapturePlugin());
      const analyticsUserId = getAnalyticsUserId(user);
      amplitudeUserId.current = analyticsUserId;
      amplitudeOidcUser.current = getOidcUserIdentity(user);
      const identityVersion = amplitudeIdentityVersion.current;
      const initPromise = amplitude.init(autocaptureKeyToUse, analyticsUserId, {
        ...(analyticsUserId === undefined ? { identityStorage: 'none' as const } : {}),
        defaultTracking: {
          sessions: true,
          pageViews: true,
          formInteractions: true,
          fileDownloads: true,
        },
      });

      // Wait for init() to complete, then send initial identify()
      initPromise?.promise
        ?.then(() => {
          if (identityVersion === amplitudeIdentityVersion.current) {
            sendIdentifyEventRef.current();
          }
        })
        .catch((error) => {
          // Handle initialization promise rejection
          amplitudeSdkInitialized.current = false;
          console.error('Error during Amplitude SDK initialization promise', error);
        });
    } catch (error) {
      amplitudeSdkInitialized.current = false;
      console.error('Error initializing Amplitude SDK with autocapture', error);
    }
  }, [enableAmplitudeAutocapture, ready, autocaptureKeyToUse, user, sendIdentifyEvent]);

  const initializeAmplitude = useCallback(() => {
    const engagement = window.engagement;
    if (!enableAmplitude || !ready || !engagement?.boot || !userAccountId || engagementBootInProgress.current) {
      return;
    }

    const setupEngagementHandlers = () => {
      detachAnalyticsHandlers();
      const handlerAnalytics = analyticsRef.current;
      if (typeof handlerAnalytics?.on === 'function') {
        const forwardHandler = (event: string, properties: Record<string, unknown>) => {
          window.engagement?.forwardEvent({ event_type: event, event_properties: properties });
        };
        forwardHandlerRef.current = forwardHandler;
        handlerAnalyticsRef.current = handlerAnalytics;
        handlerAnalytics.on('track', forwardHandler);
        handlerAnalytics.on('page', forwardHandler);
      }
      engagement.setRouter((newUrl: string) => {
        navigate(newUrl);
      });
    };

    // Segment's ready() waits for every destination plugin. A slow or stuck
    // destination must not keep the Engagement SDK from booting. ChromeAuthContext
    // supplies the same account ID Segment identifies, so boot does not need to
    // wait for Segment to resolve its user or device ID.
    if (engagementBootedUserId.current === userAccountId) {
      setupEngagementHandlers();
      return;
    }

    engagementBootInProgress.current = true;
    Promise.resolve()
      .then(() =>
        engagement.boot({
          user: {
            user_id: userAccountId,
            user_properties: {},
          },
          integrations: [
            {
              track: (event: { event_type: string; event_properties: Record<string, unknown> }) => {
                analyticsRef.current?.track(event.event_type, event.event_properties);
              },
            },
          ],
        })
      )
      .then(() => {
        engagementBootedUserId.current = userAccountId;
        setupEngagementHandlers();
      })
      .catch((error) => {
        console.error('Error initializing Amplitude', error);
      })
      .finally(() => {
        engagementBootInProgress.current = false;
      });
  }, [enableAmplitude, ready, analytics, navigate, userAccountId]);

  const addAmplitudeScript = function () {
    if (!enableAmplitude || !ready) {
      return;
    }
    if (amplitudeAdded.current) {
      initializeAmplitude();
      return;
    }
    if (typeof keyToUse !== 'string' || keyToUse.length <= 0) {
      console.error('Amplitude key is missing or malformed:', keyToUse);
      return;
    }
    const amplitudeScript = document.createElement('script');
    amplitudeScript.src = `https://cdn.amplitude.com/script/${keyToUse}.engagement.js`;
    amplitudeScript.type = 'text/javascript';
    amplitudeScript.id = 'amplitude-script';
    amplitudeScript.onload = () => {
      if (typeof window.engagement !== 'undefined' && typeof window.engagement.boot === 'function') {
        amplitudeAdded.current = true;
        initializeAmplitude();
      } else {
        console.error('Amplitude script loaded but unexpected engagement object', window.engagement);
      }
    };
    amplitudeScript.onerror = () => {
      console.error('Error loading Amplitude script', amplitudeScript.src);
    };
    if (!document.getElementById(amplitudeScript.id)) {
      document.body.appendChild(amplitudeScript);
    }
  };

  useEffect(() => {
    addAmplitudeScript();
    return () => {
      detachAnalyticsHandlers();
    };
  }, [enableAmplitude, ready, navigate, analytics, keyToUse, userAccountId, initializeAmplitude]);

  // Initialize Amplitude autocapture SDK once
  useEffect(() => {
    initializeAmplitudeAutocapture();
  }, [initializeAmplitudeAutocapture]);

  // Update user properties when activeModule, isPreview, or user changes
  useEffect(() => {
    // Only send if SDK is already initialized
    if (!amplitudeSdkInitialized.current) {
      return;
    }
    const currentOidcUser = user ? getOidcUserIdentity(user) : undefined;
    const oidcUserChanged = currentOidcUser && isDifferentOidcUser(amplitudeOidcUser.current, currentOidcUser);
    if (oidcUserChanged) {
      amplitudeIdentityVersion.current += 1;
      if (userAccountId === undefined) {
        amplitude.reset();
        amplitudeUserId.current = undefined;
      }
    }
    if (currentOidcUser) {
      amplitudeOidcUser.current = currentOidcUser;
    }
    if (userAccountId !== amplitudeUserId.current) {
      amplitude.setUserId(userAccountId);
      amplitudeUserId.current = userAccountId;
    }
    sendIdentifyEvent();
  }, [activeModule, isPreview, userAccountNumber, userAccountId, sendIdentifyEvent]);
}

export default useAmplitude;
