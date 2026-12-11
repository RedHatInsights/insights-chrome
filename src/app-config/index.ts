import type { AppConfig } from './types';
import lightwellConfig from './lightwell';

/**
 * Registry of per-app chrome configuration. Generic chrome components should
 * read from here rather than branching on specific bundle ids.
 */
const APP_CONFIGS: AppConfig[] = [lightwellConfig];

export const getAppConfig = (bundle: string | undefined): AppConfig | undefined =>
  bundle ? APP_CONFIGS.find((config) => config.bundleId === bundle) : undefined;

export type { AppConfig, AppContentFallback, AppLoadingConfig, AppPageConfig } from './types';
