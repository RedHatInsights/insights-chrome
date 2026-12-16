import React from 'react';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import { resolveLocale } from '../../utils/languageResolution';
import ChromeCatalogProvider from './ChromeCatalogProvider';

export default function withChromeIntl<Props extends object>(Component: React.ComponentType<Props>) {
  const Wrapped = (props: Props) => {
    // Exposed chunks do not share the host's Jotai store. Read the live Scalprum API instead.
    const chrome = useChrome();
    const locale = 'locale' in chrome && typeof chrome.locale === 'string' ? chrome.locale : undefined;

    return (
      <ChromeCatalogProvider language={resolveLocale(locale)}>
        <Component {...props} />
      </ChromeCatalogProvider>
    );
  };

  Wrapped.displayName = `withChromeIntl(${Component.displayName ?? Component.name})`;
  return Wrapped;
}
