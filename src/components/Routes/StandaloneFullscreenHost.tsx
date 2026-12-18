import React, { useEffect } from 'react';
import * as Sentry from '@sentry/react';
import { getModule } from '@scalprum/core';
import { ScalprumComponent, useRemoteHook, useScalprum } from '@scalprum/react-core';
import { useFlag } from '@unleash/proxy-client-react';
import { ITLess } from '../../utils/common';

/** The fullscreen request belongs to Astro, not to the Chrome drawer. */
export const HideDuringStandalone = ({ children, enabled = true }: { children: React.ReactNode; enabled?: boolean }) => {
  const { hookResult: origin } = useRemoteHook<'panel' | 'standalone' | null>({
    scope: 'virtualAssistant',
    module: './state/globalState',
    importName: 'useFullscreenOrigin',
  });
  return enabled && origin === 'standalone' ? null : <>{children}</>;
};

type AssistantStateSingleton = {
  getState: () => { fullscreenOrigin: 'panel' | 'standalone' | null };
  setFullscreenOrigin: (origin: null) => void;
  getInstance: () => { subscribe: (callback: () => void) => () => void };
};

// Keep listening after a load failure: fullscreen may be requested later, too.
const FullscreenHostFailure = ({ error }: { error?: unknown }) => {
  useEffect(() => {
    if (error != null) {
      Sentry.captureException(error, { tags: { 'chrome.operation': 'standalone_fullscreen_host' } });
    }
  }, [error]);
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    getModule<AssistantStateSingleton>('virtualAssistant', './state/globalState', 'VirtualAssistantStateSingleton')
      .then((state) => {
        if (!active) return;
        const recover = () => {
          if (state.getState().fullscreenOrigin === 'standalone') state.setFullscreenOrigin(null);
        };
        unsubscribe = state.getInstance().subscribe(recover);
        recover();
      })
      .catch((stateError: unknown) => {
        if (active) console.error('Unable to recover standalone assistant state:', stateError);
      });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);
  return null;
};

class FullscreenHostBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: unknown }> {
  state: { hasError: boolean; error: unknown } = { hasError: false, error: null };

  static getDerivedStateFromError(error: unknown) {
    return { hasError: true, error };
  }

  render() {
    return this.state.hasError ? <FullscreenHostFailure error={this.state.error} /> : this.props.children;
  }
}

const StandaloneFullscreenHost = () => {
  const isVAEnabled = useFlag('platform.va.environment.enabled');
  const initialized = useScalprum(({ initialized }) => initialized);
  if (!initialized || !isVAEnabled || ITLess()) return null;

  return (
    <FullscreenHostBoundary>
      <ScalprumComponent scope="virtualAssistant" module="./StandaloneFullscreenHost" fallback={null} ErrorComponent={<FullscreenHostFailure />} />
    </FullscreenHostBoundary>
  );
};

export default StandaloneFullscreenHost;
