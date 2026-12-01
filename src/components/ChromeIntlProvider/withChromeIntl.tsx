import React from 'react';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import { resolveLocale } from '../../utils/languageResolution';
import ChromeCatalogProvider from './ChromeCatalogProvider';

export default function withChromeIntl<Props extends object>(Component: React.ComponentType<Props>) {
  const Wrapped = (props: Props) => {
    // Exposed chunks do not share the host's Jotai store. Read the live Scalprum API instead.
    const chrome = useChrome();
    const locale = 'locale' in chrome && typeof chrome.locale === 'string' ? chrome.locale : undefined;
    // Read language as a fallback until RHCLOUD-53835 renames the field to locale.
    const language = locale ?? ('language' in chrome && typeof chrome.language === 'string' ? chrome.language : undefined);

    return (
      <ChromeCatalogProvider language={resolveLocale(language)}>
        <Component {...props} />
      </ChromeCatalogProvider>
    );
  };

  Wrapped.displayName = `withChromeIntl(${Component.displayName ?? Component.name})`;
  return Wrapped;
}
