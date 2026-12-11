import type { ComponentType } from 'react';
import { useLoadModule } from '@scalprum/react-core';

import { getAppConfig } from '../app-config';
import { getUrl } from '../hooks/useBundle';
import { getContentLoadingFallback } from './app-loading-fallbacks';

type ModuleFallbackProps = {
  scope: string;
  module: string;
  bundle: string | undefined;
  pathname: string;
};

/** Mounts the app-exposed fallback, or the configured content skeleton while it loads. */
const ModuleFallback = ({ scope, module, bundle, pathname }: ModuleFallbackProps) => {
  const [loaded] = useLoadModule<ComponentType>({ scope, module, importName: 'default' }, undefined);
  const Fallback = loaded as unknown as ComponentType | undefined;

  return Fallback ? <Fallback /> : <>{getContentLoadingFallback(bundle, pathname)}</>;
};

/**
 * Content fallback for the mounted layout. Apps can expose their own fallback
 * through `loading.contentModule` so page geometry stays app-owned; chrome
 * falls back to the configured skeleton (or the generic spinner) while the
 * module loads and for app versions that do not expose it yet.
 */
const AppContentFallback = ({ pathname = window.location.pathname }: { pathname?: string }) => {
  const bundle = getUrl('bundle');
  const moduleDefinition = getAppConfig(bundle)?.loading?.contentModule;

  if (moduleDefinition) {
    return <ModuleFallback {...moduleDefinition} bundle={bundle} pathname={pathname} />;
  }

  return <>{getContentLoadingFallback(bundle, pathname)}</>;
};

export default AppContentFallback;
