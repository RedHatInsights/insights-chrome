import type { ReactNode } from 'react';

/** Content fallback, optionally chosen per route by pathname. */
export type AppContentFallback = ReactNode | ((pathname: string) => ReactNode);

export type AppLoadingConfig = {
  /** Fallback shown by the shell before the app's layout mounts. */
  shell?: ReactNode;
  /** Fallback shown inside the app's layout, aligned with its content. */
  content?: AppContentFallback;
};

export type AppPageConfig = {
  /** Render the chrome Page as plain (no page surface). */
  isPlain?: boolean;
  /** Extra class for the chrome Page element. */
  className?: string;
};

/**
 * Per-app chrome configuration. Apps opt into behaviour here instead of adding
 * bundle checks to chrome's generic components.
 */
export type AppConfig = {
  /** Bundle id (the first path segment). */
  bundleId: string;
  loading?: AppLoadingConfig;
  page?: AppPageConfig;
};
