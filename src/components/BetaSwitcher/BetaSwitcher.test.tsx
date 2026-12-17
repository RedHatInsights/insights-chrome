jest.mock('./BetaInfoModal', () => ({
  __esModule: true,
  default: () => <div data-testid="beta-info-modal" />,
}));

jest.mock('./BetaSwitcherDropdown', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../../utils/common', () => ({
  ...jest.requireActual('../../utils/common'),
  ITLess: jest.fn(() => false),
}));

import { render } from '@testing-library/react';
import { Provider, createStore } from 'jotai';
import BetaSwitcher from './BetaSwitcher';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { ITLess } from '../../utils/common';
import { hidePreviewBannerAtom, isPreviewAtom, layoutBannerHiddenAtom } from '../../state/atoms/releaseAtom';
import { userConfigAtom } from '../../state/atoms/userConfigAtom';
import { setServiceDegradedAtom } from '../../state/atoms/degradedStateAtom';

const mockedITLess = ITLess as jest.Mock;

type StoreOptions = { uiPreviewSeen?: boolean; isPreview?: boolean };

const renderBetaSwitcher = (
  previewHidden = false,
  layoutHidden = false,
  userPersonalizationDegraded = false,
  { uiPreviewSeen = true, isPreview = false }: StoreOptions = {}
) => {
  const store = createStore();
  store.set(hidePreviewBannerAtom, previewHidden);
  store.set(isPreviewAtom, isPreview);
  store.set(layoutBannerHiddenAtom, layoutHidden);
  store.set(userConfigAtom, { data: { uiPreviewSeen }, ready: true } as any);
  store.set(setServiceDegradedAtom, { service: 'userPersonalization', degraded: userPersonalizationDegraded });

  return render(
    <Provider store={store}>
      <BetaSwitcher />
    </Provider>
  );
};

describe('BetaSwitcher', () => {
  beforeEach(() => {
    mockedITLess.mockReturnValue(false);
  });

  it('should render when no hide flags are set', () => {
    const { container } = renderBetaSwitcher();
    expect(container.querySelector('.chr-c-beta-switcher')).toBeTruthy();
  });

  it('should not render when layoutBannerHiddenAtom is true', () => {
    const { container } = renderBetaSwitcher(false, true);
    expect(container.querySelector('.chr-c-beta-switcher')).toBeFalsy();
  });

  it('should not render when banner is hidden by user', () => {
    const { container } = renderBetaSwitcher(true);
    expect(container.querySelector('.chr-c-beta-switcher')).toBeFalsy();
  });

  it('should enable the preview toggle when personalization is healthy', () => {
    const { container } = renderBetaSwitcher();
    expect(container.querySelector<HTMLInputElement>('#preview-toggle')?.disabled).toBe(false);
  });

  it('should disable the preview toggle when personalization is degraded', () => {
    const { container } = renderBetaSwitcher(false, false, true);
    expect(container.querySelector<HTMLInputElement>('#preview-toggle')?.disabled).toBe(true);
  });

  it('should mount BetaInfoModal next to the bar for first-time users', () => {
    const { container } = renderBetaSwitcher(false, false, false, { uiPreviewSeen: false });
    expect(container.querySelector('.chr-c-beta-switcher')).toBeTruthy();
    expect(container.querySelector('[data-testid="beta-info-modal"]')).toBeTruthy();
  });

  it('should not mount BetaInfoModal when the bar is hidden by the user', () => {
    const { container } = renderBetaSwitcher(true, false, false, { uiPreviewSeen: false });
    expect(container.querySelector('[data-testid="beta-info-modal"]')).toBeFalsy();
  });

  it('should not mount BetaInfoModal when a layout hides the bar', () => {
    const { container } = renderBetaSwitcher(false, true, false, { uiPreviewSeen: false });
    expect(container.querySelector('[data-testid="beta-info-modal"]')).toBeFalsy();
  });

  describe('in ITLess environments', () => {
    beforeEach(() => {
      mockedITLess.mockReturnValue(true);
    });

    it('should not render the bar while Preview mode is off', () => {
      const { container } = renderBetaSwitcher();
      expect(container.querySelector('.chr-c-beta-switcher')).toBeFalsy();
    });

    it('should not render the bar while Preview mode is on', () => {
      const { container } = renderBetaSwitcher(false, false, false, { isPreview: true });
      expect(container.querySelector('.chr-c-beta-switcher')).toBeFalsy();
    });

    it('should keep BetaInfoModal mounted for first-time users so the settings menu can open it', () => {
      const { container } = renderBetaSwitcher(false, false, false, { uiPreviewSeen: false });
      expect(container.querySelector('.chr-c-beta-switcher')).toBeFalsy();
      expect(container.querySelector('[data-testid="beta-info-modal"]')).toBeTruthy();
    });

    it('should not mount BetaInfoModal once the user has seen it', () => {
      const { container } = renderBetaSwitcher();
      expect(container.querySelector('[data-testid="beta-info-modal"]')).toBeFalsy();
    });
  });

  it('does not mutate the render-root height (layout is handled by the .chr-c-shell flex column)', () => {
    // Regression guard: the old implementation imperatively set an inline
    // `height: calc(100vh - <bannerHeight>px)` on #chrome-app-render-root. The flex shell now owns
    // the sizing, so the banner must leave the render-root's inline height untouched.
    const renderRoot = document.createElement('div');
    renderRoot.id = 'chrome-app-render-root';
    document.body.appendChild(renderRoot);

    try {
      renderBetaSwitcher();
      expect(renderRoot.style.height).toBe('');
    } finally {
      renderRoot.remove();
    }
  });
});
