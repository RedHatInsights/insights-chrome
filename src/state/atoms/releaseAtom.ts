import axios from 'axios';
import { updateVisibilityFunctionsBeta, visibilityFunctionsExist } from '../../utils/VisibilitySingleton';
import { atomWithToggle } from './utils';
import { getUnleashClient, unleashClientExists } from '../../components/FeatureFlags/unleashClient';
import { SearchPermissionsCache } from './localSearchAtom';
import { WritableAtom, atom } from 'jotai';
import { userConfigAtom } from './userConfigAtom';
import { ChromeUserConfig } from '../../utils/initUserConfig';
import { ITLess, LIGHTWELL_BUNDLE_ID } from '../../utils/common';
import { getUrl } from '../../hooks/useBundle';

const isLightwellBundle = getUrl('bundle') === LIGHTWELL_BUNDLE_ID;

export const previewModalOpenAtom = atomWithToggle(false);

const HIDE_PREVIEW_BANNER_KEY = 'chrome:preview:banner:hide';

// Private primitive holding the current preview value. Written only through `isPreviewAtom`
// (user toggle, persists) or `hydratePreviewAtom` (trusted source, does not persist).
const previewValueAtom = atom<boolean>(false);

// Shared side effects for a preview change. `persist` controls the ONLY difference between a user
// toggle and a hydrate: whether the value is written back to the personalization API. Everything
// else (search cache, visibility functions, feature-flag context, banner) runs in both cases.
async function applyPreviewSideEffects(isPreview: boolean, persist: boolean) {
  // Synchronous side effects run first so that visibility helpers and feature
  // flags reflect the new mode immediately, regardless of the preference POST.
  try {
    SearchPermissionsCache.clear();
    // Required to change the `isBeta` function return value in the visibility functions
    if (visibilityFunctionsExist()) {
      updateVisibilityFunctionsBeta(isPreview);
    }
    if (unleashClientExists()) {
      // Required to change the `platform.chrome.ui.preview` context in the feature flags, TS is bugged
      getUnleashClient().updateContext({
        // make sure to re-use the prev context
        ...getUnleashClient().getContext(),
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        'platform.chrome.ui.preview': isPreview,
      });
    }
  } catch (error) {
    console.error('Failed to update the visibility functions or feature flags context', error);
  }

  // Persist the preference asynchronously. A failure here must not prevent
  // the visibility/feature-flag updates that already ran above.
  if (persist && visibilityFunctionsExist()) {
    try {
      await axios.post('/api/chrome-service/v1/user/update-ui-preview', { uiPreview: isPreview });
    } catch (error) {
      console.error('Failed to persist preview preference', error);
    }
  }

  // make sure the banner shows after preview is toggled
  if (isPreview) {
    localStorage.removeItem(HIDE_PREVIEW_BANNER_KEY);
  }
}

/**
 * User-facing preview toggle. On write it persists the value to the personalization API
 * (update-ui-preview POST) alongside the visibility/feature-flag side effects. Keeps the historical
 * `atomWithToggle` contract: read `boolean`, write `boolean | undefined` (undefined flips the
 * current value); the POST stays fire-and-forget so the toggle is non-blocking.
 */
export const isPreviewAtom = atom(
  (get) => get(previewValueAtom),
  (get, set, nextValue?: boolean) => {
    const update = nextValue ?? !get(previewValueAtom);
    set(previewValueAtom, update);
    void applyPreviewSideEffects(update, true);
  }
) as WritableAtom<boolean, [boolean?], void>;

/**
 * Hydrate preview from a trusted source (server config on load, or the degraded fallback) WITHOUT
 * persisting it back. Runs the same visibility/feature-flag side effects as a user toggle but never
 * POSTs update-ui-preview, so a transient config-fetch failure can never clobber the user's saved
 * preference (see `useSessionConfig`).
 */
export const hydratePreviewAtom = atom(null, (get, set, isPreview: boolean) => {
  set(previewValueAtom, isPreview);
  void applyPreviewSideEffects(isPreview, false);
});

export const togglePreviewWithCheckAtom = atom(null, (get, set, update?: boolean) => {
  const isPreview = get(isPreviewAtom);
  const userConfig = get(userConfigAtom);
  if (!isPreview && !userConfig.data?.uiPreviewSeen) {
    set(previewModalOpenAtom, true);
  } else {
    set(isPreviewAtom, update);
  }
});

const initialHidePreviewBanner = localStorage.getItem(HIDE_PREVIEW_BANNER_KEY) === 'true';
export const hidePreviewBannerAtom = atomWithToggle(initialHidePreviewBanner, async (hidePreviewBanner) => {
  // hide the banner for session until preview is turned off
  if (hidePreviewBanner) {
    localStorage.setItem(HIDE_PREVIEW_BANNER_KEY, 'true');
  }
});

const layoutBannerHiddenRequestAtom = atom(isLightwellBundle);

/**
 * Atom for layouts to signal that the preview banner should be hidden.
 * Initialized from the active bundle ID so the banner never renders on Lightwell routes,
 * even before any component mounts.
 * The banner is never shown in ITLess (FedRAMP) environments, so this always reads true there, even
 * after a layout writes false (Lightwell does on unmount). ITLess() is evaluated on read, not at module load.
 */
export const layoutBannerHiddenAtom = atom(
  (get) => {
    const hiddenByLayout = get(layoutBannerHiddenRequestAtom);
    return ITLess() || hiddenByLayout;
  },
  (get, set, hidden: boolean) => set(layoutBannerHiddenRequestAtom, hidden)
);

/**
 * Atom for layouts to signal that the glass theme should be force-enabled.
 * Initialized from the active bundle ID so the glass theme is already active
 * before Header/Tools first renders on Lightwell routes.
 */
export const layoutForceGlassThemeAtom = atom(isLightwellBundle);

/**
 * Atom for layouts to signal that the felt theme should be force-enabled.
 * Initialized from the active bundle ID so the felt theme is already active
 * before Header/Tools first renders on Lightwell routes.
 */
export const layoutForceFeltThemeAtom = atom(isLightwellBundle);

/**
 * Atom for layouts to signal a simplified header for Lightwell.
 * When true, the AllServicesDropdown is replaced with a static "Lightwell"
 * header and the Search input is hidden.
 */
export const layoutLightwellHeaderAtom = atom(isLightwellBundle);

export const setPreviewSeenAtom = atom(null, async (get, set) => {
  try {
    const userConfig = await axios.post<ChromeUserConfig>('/api/chrome-service/v1/user/mark-preview-seen');
    set(userConfigAtom, userConfig.data);
  } catch (error) {
    console.error('Failed to update the preview seen flag', error);
  }
});
