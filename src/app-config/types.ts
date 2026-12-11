import type { ReactNode } from 'react';

/** Content fallback, optionally chosen per route by pathname. */
export type AppContentFallback = ReactNode | ((pathname: string) => ReactNode);

/** Federated module the app exposes for the in-layout content fallback. */
export type AppContentModule = {
  scope: string;
  module: string;
};

export type AppLoadingConfig = {
  /** Fallback shown by the shell before the app's layout mounts. */
  shell?: ReactNode;
  /** Fallback shown inside the app's layout, aligned with its content. */
  content?: AppContentFallback;
  /**
   * Preferred over `content` when the app exposes it: chrome mounts the app's
   * own fallback so page geometry stays app-owned. Falls back to `content`
   * while the module loads or when the deployed app does not expose it.
   */
  contentModule?: AppContentModule;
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
