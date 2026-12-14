import React, { Fragment } from 'react';
import { ScalprumComponent, useRemoteHook, useScalprum } from '@scalprum/react-core';
import { useFlag } from '@unleash/proxy-client-react';
import { ITLess } from '../../utils/common';
import SilentErrorBoundary from './SilentErrorBoundary';

/** The fullscreen request belongs to Astro, not to the Chrome drawer. */
export const HideDuringStandalone = ({ children, enabled = true }: { children: React.ReactNode; enabled?: boolean }) => {
  const { hookResult: origin } = useRemoteHook<'panel' | 'standalone' | null>({
    scope: 'virtualAssistant',
    module: './state/globalState',
    importName: 'useFullscreenOrigin',
  });
  return enabled && origin === 'standalone' ? null : <>{children}</>;
};

const StandaloneFullscreenHost = () => {
  const isVAEnabled = useFlag('platform.va.environment.enabled');
  const initialized = useScalprum(({ initialized }) => initialized);
  if (!initialized || !isVAEnabled || ITLess()) return null;

  return (
    <SilentErrorBoundary>
      <ScalprumComponent scope="virtualAssistant" module="./StandaloneFullscreenHost" fallback={null} ErrorComponent={<Fragment />} />
    </SilentErrorBoundary>
  );
};

export default StandaloneFullscreenHost;
