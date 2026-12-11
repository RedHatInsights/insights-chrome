import type { ReactNode } from 'react';

import { getAppConfig } from '../app-config';
import { getUrl } from '../hooks/useBundle';
import LoadingFallback from './loading-fallback';

/**
 * Loading fallbacks for app routes. Apps opt into a layout-matched skeleton via
 * `app-config`; bundles without an entry keep the generic spinner. The shell
 * fallback is a stable node; content can be picked per route by pathname.
 */
export const getShellLoadingFallback = (bundle: string | undefined = getUrl('bundle')): ReactNode => getAppConfig(bundle)?.loading?.shell ?? LoadingFallback;

export const getContentLoadingFallback = (bundle: string | undefined = getUrl('bundle'), pathname: string = window.location.pathname): ReactNode => {
  const content = getAppConfig(bundle)?.loading?.content;
  return typeof content === 'function' ? content(pathname) : (content ?? LoadingFallback);
};
