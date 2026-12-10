import type { ReactNode } from 'react';

import { getAppConfig } from '../app-config';
import { getUrl } from '../hooks/useBundle';
import LoadingFallback from './loading-fallback';

/**
 * Loading fallbacks for app routes. Apps opt into a layout-matched skeleton via
 * `app-config`; bundles without an entry keep the generic spinner. Both helpers
 * return stable nodes so suspended parents don't reset them.
 */
export const getShellLoadingFallback = (bundle: string | undefined = getUrl('bundle')): ReactNode => getAppConfig(bundle)?.loading?.shell ?? LoadingFallback;

export const getContentLoadingFallback = (bundle: string | undefined = getUrl('bundle')): ReactNode =>
  getAppConfig(bundle)?.loading?.content ?? LoadingFallback;
