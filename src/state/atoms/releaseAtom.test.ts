import { createStore } from 'jotai';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { ITLess } from '../../utils/common';
import { layoutBannerHiddenAtom, layoutForceFeltThemeAtom, layoutForceGlassThemeAtom, layoutLightwellHeaderAtom } from './releaseAtom';

jest.mock('../../utils/common', () => ({
  ...jest.requireActual('../../utils/common'),
  ITLess: jest.fn(() => false),
}));

const mockedITLess = ITLess as jest.Mock;

describe('Lightwell layout atoms', () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
  });

  it('layoutBannerHiddenAtom should default to false on non-Lightwell paths', () => {
    expect(store.get(layoutBannerHiddenAtom)).toBe(false);
  });

  it('layoutForceGlassThemeAtom should default to false on non-Lightwell paths', () => {
    expect(store.get(layoutForceGlassThemeAtom)).toBe(false);
  });

  it('layoutForceFeltThemeAtom should default to false on non-Lightwell paths', () => {
    expect(store.get(layoutForceFeltThemeAtom)).toBe(false);
  });

  it('layoutLightwellHeaderAtom should default to false on non-Lightwell paths', () => {
    expect(store.get(layoutLightwellHeaderAtom)).toBe(false);
  });

  it('layoutLightwellHeaderAtom should be writable', () => {
    store.set(layoutLightwellHeaderAtom, true);
    expect(store.get(layoutLightwellHeaderAtom)).toBe(true);
  });

  it('layoutBannerHiddenAtom should be writable', () => {
    store.set(layoutBannerHiddenAtom, true);
    expect(store.get(layoutBannerHiddenAtom)).toBe(true);
  });

  it('layoutBannerHiddenAtom should follow layout writes outside ITLess, as Lightwell does on mount and unmount', () => {
    store.set(layoutBannerHiddenAtom, true);
    expect(store.get(layoutBannerHiddenAtom)).toBe(true);
    store.set(layoutBannerHiddenAtom, false);
    expect(store.get(layoutBannerHiddenAtom)).toBe(false);
  });

  it('layoutForceGlassThemeAtom should be writable', () => {
    store.set(layoutForceGlassThemeAtom, true);
    expect(store.get(layoutForceGlassThemeAtom)).toBe(true);
  });

  it('layoutForceFeltThemeAtom should be writable', () => {
    store.set(layoutForceFeltThemeAtom, true);
    expect(store.get(layoutForceFeltThemeAtom)).toBe(true);
  });

  it('each layout atom should be independent', () => {
    store.set(layoutLightwellHeaderAtom, true);
    expect(store.get(layoutBannerHiddenAtom)).toBe(false);
    expect(store.get(layoutForceGlassThemeAtom)).toBe(false);
    expect(store.get(layoutForceFeltThemeAtom)).toBe(false);
  });
});

describe('layoutBannerHiddenAtom in ITLess environments', () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
    mockedITLess.mockReturnValue(true);
  });

  afterEach(() => {
    mockedITLess.mockReturnValue(false);
  });

  it('should default to true', () => {
    expect(store.get(layoutBannerHiddenAtom)).toBe(true);
  });

  it('should stay true when a layout clears it, as Lightwell does on unmount', () => {
    store.set(layoutBannerHiddenAtom, true);
    store.set(layoutBannerHiddenAtom, false);
    expect(store.get(layoutBannerHiddenAtom)).toBe(true);
  });

  it('should not change the other layout atoms', () => {
    expect(store.get(layoutForceGlassThemeAtom)).toBe(false);
    expect(store.get(layoutForceFeltThemeAtom)).toBe(false);
    expect(store.get(layoutLightwellHeaderAtom)).toBe(false);
  });
});

describe('Lightwell layout atoms initialized from active bundle ID', () => {
  afterEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('should default to true when active bundle is lightwell', () => {
    window.history.pushState({}, '', '/lightwell/some-page');

    /* eslint-disable @typescript-eslint/no-require-imports */
    jest.isolateModules(() => {
      const { layoutBannerHiddenAtom, layoutForceGlassThemeAtom, layoutForceFeltThemeAtom, layoutLightwellHeaderAtom } = require('./releaseAtom');
      const { createStore } = require('jotai');
      const store = createStore();

      expect(store.get(layoutBannerHiddenAtom)).toBe(true);
      expect(store.get(layoutForceGlassThemeAtom)).toBe(true);
      expect(store.get(layoutForceFeltThemeAtom)).toBe(true);
      expect(store.get(layoutLightwellHeaderAtom)).toBe(true);
    });
    /* eslint-enable @typescript-eslint/no-require-imports */
  });

  it('should default to true on the bare /lightwell route', () => {
    window.history.pushState({}, '', '/lightwell');

    /* eslint-disable @typescript-eslint/no-require-imports */
    jest.isolateModules(() => {
      const { layoutBannerHiddenAtom, layoutForceGlassThemeAtom, layoutForceFeltThemeAtom, layoutLightwellHeaderAtom } = require('./releaseAtom');
      const { createStore } = require('jotai');
      const store = createStore();

      expect(store.get(layoutBannerHiddenAtom)).toBe(true);
      expect(store.get(layoutForceGlassThemeAtom)).toBe(true);
      expect(store.get(layoutForceFeltThemeAtom)).toBe(true);
      expect(store.get(layoutLightwellHeaderAtom)).toBe(true);
    });
    /* eslint-enable @typescript-eslint/no-require-imports */
  });

  it('should default to false when active bundle is not lightwell', () => {
    window.history.pushState({}, '', '/insights/dashboard');

    /* eslint-disable @typescript-eslint/no-require-imports */
    jest.isolateModules(() => {
      const { layoutBannerHiddenAtom, layoutForceGlassThemeAtom, layoutForceFeltThemeAtom, layoutLightwellHeaderAtom } = require('./releaseAtom');
      const { createStore } = require('jotai');
      const store = createStore();

      expect(store.get(layoutBannerHiddenAtom)).toBe(false);
      expect(store.get(layoutForceGlassThemeAtom)).toBe(false);
      expect(store.get(layoutForceFeltThemeAtom)).toBe(false);
      expect(store.get(layoutLightwellHeaderAtom)).toBe(false);
    });
    /* eslint-enable @typescript-eslint/no-require-imports */
  });
});
