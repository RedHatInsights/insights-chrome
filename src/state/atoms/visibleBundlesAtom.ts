import { atom, useAtomValue, useSetAtom } from 'jotai';
import { useEffect, useRef } from 'react';
import axios from 'axios';
import { BundleNavigation, NavItem } from '../../@types/types.d';
import { evaluateVisibility } from '../../utils/isNavItemVisible';
import fetchNavigationFiles from '../../utils/fetchNavigationFiles';
import { getChromeStaticPathname } from '../../utils/common';
import useFeoConfig from '../../hooks/useFeoConfig';
import { useFlagsStatus } from '@unleash/proxy-client-react';
import { AllServicesGroup, AllServicesLink, AllServicesSection, isAllServicesGroup, isAllServicesLink } from '../../components/AllServices/allServicesLinks';
import { cacheFetch } from '../../utils/cacheFetch';
import { CONFIG_SOURCES, reportConfigSource } from '../../utils/configCacheStatus';
import { degradedStateAtom, setServiceDegradedAtom } from './degradedStateAtom';

import { feoLocalizationEnabledAtom, feoMessagesAtom } from './feoLocaleAtom';
import { localizeBundles, localizeServiceTiles } from '../../utils/feoLocalization';

export const visibleBundlesAtom = atom<BundleNavigation[]>([]);
export const localizedVisibleBundlesAtom = atom((get) => {
  const bundles = get(visibleBundlesAtom);
  const messages = get(feoMessagesAtom);
  return localizeBundles(bundles, messages);
});
export const localizedServiceTilesAtom = atom((get) => {
  const tiles = get(visibleServiceTilesAtom);
  const messages = get(feoMessagesAtom);
  return localizeServiceTiles(tiles, messages);
});
export const visibleBundlesReadyAtom = atom(false);
export const visibleBundlesErrorAtom = atom(false);
export const visibleServiceTilesAtom = atom<AllServicesSection[]>([]);
export const visibleServiceTilesReadyAtom = atom(false);
export const visibleServiceTilesErrorAtom = atom(false);

export const filterHiddenItems = (navItems: NavItem[]): NavItem[] => {
  return (
    navItems
      .filter((item) => !item.isHidden)
      .map((item) => ({
        ...item,
        ...(item.navItems ? { navItems: filterHiddenItems(item.navItems) } : {}),
      }))
      // Prune containers bottom-up so an empty nested group cannot leave an empty heading.
      .filter((item) => !(typeof item.groupId === 'string' || item.expandable) || !item.navItems || item.navItems.length > 0)
  );
};

export const evaluateBundleNavItems = async (bundles: BundleNavigation[], onError?: () => void): Promise<BundleNavigation[]> => {
  return Promise.all(
    bundles.map(async (bundle) => {
      const evaluated = await Promise.all(
        (bundle.navItems ?? []).map((item) => evaluateVisibility(item, { source: 'navigation', bundleId: bundle.id, onError }))
      );
      return { ...bundle, navItems: filterHiddenItems(evaluated) };
    })
  );
};

export const evaluateServiceTilesVisibility = async (sections: AllServicesSection[], onError?: () => void): Promise<AllServicesSection[]> => {
  return Promise.all(
    sections.map(async (section) => {
      const evaluatedLinks = await Promise.all(
        section.links.map(async (link) => {
          if (isAllServicesGroup(link)) {
            const groupLinks = Array.isArray(link.links) ? link.links : [];
            const links = await Promise.all(groupLinks.map((item) => evaluateVisibility(item, { source: 'service-tiles', onError })));
            return { ...link, links } as AllServicesGroup;
          } else if (isAllServicesLink(link)) {
            return evaluateVisibility(link, { source: 'service-tiles', onError });
          }
          return link;
        })
      );

      const visibleLinks = evaluatedLinks.filter((link) => {
        if (!link) return false;
        if ((link as NavItem).isHidden) return false;
        return true;
      });

      const linksWithFilteredGroups = visibleLinks.map((link) => {
        if (isAllServicesGroup(link as AllServicesGroup)) {
          return { ...(link as AllServicesGroup), links: (link as AllServicesGroup).links.filter((item) => !(item as NavItem).isHidden) };
        }
        return link;
      }) as (AllServicesLink | AllServicesGroup)[];

      return { ...section, links: linksWithFilteredGroups };
    })
  );
};

const GENERATED_SERVICES_PATH = '/api/chrome-service/v1/static/service-tiles-generated.json';

const isServiceLinkConfig = (value: unknown): value is AllServicesLink => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const link = value as Record<string, unknown>;
  return typeof link.href === 'string' && typeof link.title === 'string';
};

const isServiceTilesConfig = (data: unknown): data is AllServicesSection[] => {
  if (!Array.isArray(data)) {
    return false;
  }

  return data.every((section) => {
    if (typeof section !== 'object' || section === null) {
      return false;
    }

    const value = section as Record<string, unknown>;
    if (typeof value.title !== 'string' || !Array.isArray(value.links)) {
      return false;
    }

    return value.links.every((link) => {
      if (typeof link !== 'object' || link === null) {
        return false;
      }

      const value = link as Record<string, unknown>;
      if (value.isGroup === true) {
        return typeof value.title === 'string' && Array.isArray(value.links) && value.links.every(isServiceLinkConfig);
      }

      return isServiceLinkConfig(link);
    });
  });
};

export const loadServiceTiles = async (feoGenerated: boolean, signal: AbortSignal): Promise<AllServicesSection[]> => {
  if (!feoGenerated) {
    reportConfigSource(CONFIG_SOURCES.SERVICE_TILES, false);
    return axios.get<AllServicesSection[]>(`${getChromeStaticPathname('services')}/services-generated.json`, { signal }).then((response) => response.data);
  }

  try {
    const { data, fromCache } = await cacheFetch(
      CONFIG_SOURCES.SERVICE_TILES,
      () =>
        axios.get<unknown>(GENERATED_SERVICES_PATH, { signal }).then((response) => {
          if (!isServiceTilesConfig(response.data)) {
            throw new Error('service-tiles-generated.json: invalid payload');
          }
          return response.data;
        }),
      undefined,
      isServiceTilesConfig
    );
    reportConfigSource(CONFIG_SOURCES.SERVICE_TILES, fromCache);
    if (fromCache) {
      console.warn('[chrome] Service tiles loaded from IndexedDB cache (origin unavailable)');
    }
    return data;
  } catch (error) {
    reportConfigSource(CONFIG_SOURCES.SERVICE_TILES, false);
    throw error;
  }
};

const keepCurrentVisibility = (error: unknown) => {
  console.error('Failed to re-evaluate visibility after entitlements recovery', error);
};

/**
 * Single initializer hook — call once, high in the component tree.
 * Fetches bundles and service tiles, evaluates visibility, and writes to atoms.
 * Consumers use useVisibleBundles() / useVisibleServiceTiles() which only read.
 */
export const useInitVisibleBundles = () => {
  const feoGenerated = useFeoConfig();
  const { flagsReady, flagsError } = useFlagsStatus();
  const setLocalizationEnabled = useSetAtom(feoLocalizationEnabledAtom);
  useEffect(() => {
    setLocalizationEnabled(feoGenerated);
  }, [feoGenerated, setLocalizationEnabled]);
  const setBundles = useSetAtom(visibleBundlesAtom);
  const setBundlesReady = useSetAtom(visibleBundlesReadyAtom);
  const setBundlesError = useSetAtom(visibleBundlesErrorAtom);
  const setTiles = useSetAtom(visibleServiceTilesAtom);
  const setTilesReady = useSetAtom(visibleServiceTilesReadyAtom);
  const setTilesError = useSetAtom(visibleServiceTilesErrorAtom);
  const setServiceDegraded = useSetAtom(setServiceDegradedAtom);
  const entitlementsDegraded = useAtomValue(degradedStateAtom).entitlements;
  const wasEntitlementsDegradedRef = useRef(entitlementsDegraded);
  // Unfiltered configs from the last successful fetch, so a recovery can re-evaluate without fetching again.
  const sourceBundlesRef = useRef<BundleNavigation[] | undefined>(undefined);
  const sourceTilesRef = useRef<AllServicesSection[] | undefined>(undefined);
  // Shared by the config-load and recovery effects: only the most recently started evaluation of a source may apply.
  const bundlesGenerationRef = useRef(0);
  const tilesGenerationRef = useRef(0);

  useEffect(() => {
    if (!flagsReady && !flagsError) {
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    setBundlesError(false);
    setTilesError(false);

    fetchNavigationFiles(feoGenerated)
      .then((bundles) => {
        if (cancelled) return;
        sourceBundlesRef.current = bundles;
        const generation = ++bundlesGenerationRef.current;
        let bundlesDegraded = false;
        return evaluateBundleNavItems(bundles, () => (bundlesDegraded = true)).then((result) => {
          if (generation === bundlesGenerationRef.current) {
            setBundles(result);
            setBundlesReady(true);
            setServiceDegraded({ service: 'navigation', degraded: bundlesDegraded });
          }
        });
      })
      .catch((error) => {
        if (cancelled) return;
        console.error('Failed to fetch and evaluate bundles', error);
        setBundlesError(true);
        setBundlesReady(true);
        setServiceDegraded({ service: 'navigation', degraded: true });
      });

    loadServiceTiles(feoGenerated, controller.signal)
      .then((tiles) => {
        if (cancelled) return;
        sourceTilesRef.current = tiles;
        const generation = ++tilesGenerationRef.current;
        let tilesDegraded = false;
        return evaluateServiceTilesVisibility(tiles, () => (tilesDegraded = true)).then((result) => {
          if (generation === tilesGenerationRef.current) {
            setTiles(result);
            setTilesReady(true);
            setServiceDegraded({ service: 'serviceTiles', degraded: tilesDegraded });
          }
        });
      })
      .catch((error) => {
        if (cancelled) return;
        console.error('Failed to fetch and evaluate service tiles', error);
        setTilesError(true);
        setTilesReady(true);
        setServiceDegraded({ service: 'serviceTiles', degraded: true });
      });

    return () => {
      cancelled = true;
      controller.abort();
      // A newer config load is starting (or the hook unmounted): no pending evaluation of the old config may apply.
      bundlesGenerationRef.current += 1;
      tilesGenerationRef.current += 1;
    };
  }, [feoGenerated, flagsReady, flagsError]);

  // Entitlements recovered in-session (degraded → healthy): re-evaluate the loaded configs so items gated by
  // `isEntitled` reflect the recovered map without a reload. Only on recovery, never when entering an outage,
  // and without re-fetching, so a failing config origin cannot replace a working navigation.
  useEffect(() => {
    const recovered = wasEntitlementsDegradedRef.current && !entitlementsDegraded;
    wasEntitlementsDegradedRef.current = entitlementsDegraded;
    if (!recovered) {
      return;
    }

    // No cleanup cancellation: a renewed outage must not cancel the only evaluation able to mark a source ready.
    // The generation refs already drop superseded results, and the config-load cleanup invalidates them on unmount.
    const bundles = sourceBundlesRef.current;
    const tiles = sourceTilesRef.current;
    if (bundles) {
      const generation = ++bundlesGenerationRef.current;
      let bundlesDegraded = false;
      evaluateBundleNavItems(bundles, () => (bundlesDegraded = true)).then((result) => {
        if (generation === bundlesGenerationRef.current) {
          setBundles(result);
          // A recovery can supersede the first evaluation of a config, so it must also mark the source ready.
          setBundlesReady(true);
          setServiceDegraded({ service: 'navigation', degraded: bundlesDegraded });
        }
      }, keepCurrentVisibility);
    }
    if (tiles) {
      const generation = ++tilesGenerationRef.current;
      let tilesDegraded = false;
      evaluateServiceTilesVisibility(tiles, () => (tilesDegraded = true)).then((result) => {
        if (generation === tilesGenerationRef.current) {
          setTiles(result);
          setTilesReady(true);
          setServiceDegraded({ service: 'serviceTiles', degraded: tilesDegraded });
        }
      }, keepCurrentVisibility);
    }
  }, [entitlementsDegraded]);
};

/** Localized presentation data; routing, IDs, and visibility stay unchanged.
 * Use visibleBundlesAtom directly when English source configuration is needed.
 */
export const useVisibleBundles = () => {
  return useAtomValue(localizedVisibleBundlesAtom);
};

export const useVisibleBundlesReady = () => {
  return useAtomValue(visibleBundlesReadyAtom);
};

export const useVisibleBundlesError = () => {
  return useAtomValue(visibleBundlesErrorAtom);
};

export const useVisibleServiceTiles = () => {
  const tiles = useAtomValue(localizedServiceTilesAtom);
  const ready = useAtomValue(visibleServiceTilesReadyAtom);
  const error = useAtomValue(visibleServiceTilesErrorAtom);
  return { tiles, ready, error };
};
