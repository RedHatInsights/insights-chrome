import { getAppConfig } from '../app-config';
import { LIGHTWELL_BUNDLE_ID } from './common';
import { getContentLoadingFallback, getShellLoadingFallback } from './app-loading-fallbacks';
import LoadingFallback from './loading-fallback';

describe('app loading fallbacks', () => {
  it('returns the configured skeleton for a known bundle', () => {
    const config = getAppConfig(LIGHTWELL_BUNDLE_ID);

    expect(config?.page).toEqual({ isPlain: true, className: 'chr-c-page--lightwell' });
    expect(config?.loading?.shell).toBeTruthy();
    expect(getShellLoadingFallback(LIGHTWELL_BUNDLE_ID)).toBe(config?.loading?.shell);
    expect(typeof config?.loading?.content).toBe('function');
  });

  it('uses the table skeleton only on the repositories route', () => {
    expect(getContentLoadingFallback(LIGHTWELL_BUNDLE_ID, '/lightwell')).not.toBe(LoadingFallback);
    expect(getContentLoadingFallback(LIGHTWELL_BUNDLE_ID, '/lightwell/')).not.toBe(LoadingFallback);
    expect(getContentLoadingFallback(LIGHTWELL_BUNDLE_ID, '/lightwell/beacon')).toBe(LoadingFallback);
    expect(getContentLoadingFallback(LIGHTWELL_BUNDLE_ID, '/lightwell/lens/report')).toBe(LoadingFallback);
  });

  it('keeps the generic spinner for bundles without config', () => {
    expect(getAppConfig('not-an-app')).toBeUndefined();
    expect(getAppConfig(undefined)).toBeUndefined();
    expect(getShellLoadingFallback('not-an-app')).toBe(LoadingFallback);
    expect(getContentLoadingFallback('not-an-app')).toBe(LoadingFallback);
  });
});
