export type AppPageConfig = {
  /** Render the chrome Page as plain (no page surface). */
  isPlain?: boolean;
  /** Extra class for the chrome Page element. */
  className?: string;
};

export type AppConfig = {
  /** Bundle id (the first path segment). */
  bundleId: string;
  page?: AppPageConfig;
};
