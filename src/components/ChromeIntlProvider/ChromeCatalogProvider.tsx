import React, { useEffect, useState } from 'react';
import { IntlProvider, ReactIntlErrorCode } from 'react-intl';
import { getEnv } from '../../utils/common';
import { SupportedLanguage } from '../../utils/languageResolution';
import { messageCatalogs } from '../../locales/messageCatalogs';
import englishCatalog from '../../locales/en.json';

type ChromeCatalogProviderProps = React.PropsWithChildren<{
  language: SupportedLanguage;
  syncDocumentLanguage?: boolean;
}>;

/**
 * English ships statically for first paint; other catalogs load on demand.
 * Until a requested catalog arrives, keep the current catalog. If the load
 * fails, use English defaultMessages with the requested locale's formatting.
 */
const ChromeCatalogProvider = ({ children, language, syncDocumentLanguage = false }: ChromeCatalogProviderProps) => {
  const [loadedLocale, setLoadedLocale] = useState<SupportedLanguage>('en');
  const [catalog, setCatalog] = useState<Record<string, string> | null>(englishCatalog);

  useEffect(() => {
    if (syncDocumentLanguage) {
      // Preload library catalogs without mislabeling Chrome's English fallback.
      document.documentElement.dataset.consoleLanguage = language;
    }
  }, [language, syncDocumentLanguage]);

  useEffect(() => {
    if (syncDocumentLanguage) {
      document.documentElement.lang = catalog ? loadedLocale : 'en';
    }
  }, [catalog, loadedLocale, syncDocumentLanguage]);

  useEffect(() => {
    if (language === 'en') {
      setLoadedLocale('en');
      setCatalog(englishCatalog);
      return;
    }

    const loader = messageCatalogs[language];
    if (!loader) {
      setLoadedLocale(language);
      setCatalog(null);
      return;
    }

    let cancelled = false;
    loader()
      .then((module) => {
        if (!cancelled) {
          setLoadedLocale(language);
          setCatalog(module.default);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadedLocale(language);
          setCatalog(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [language]);

  return (
    <IntlProvider
      locale={loadedLocale}
      messages={catalog ?? undefined}
      defaultLocale="en"
      onError={(error) => {
        if (
          (getEnv() === 'stage' && !window.location.origin.includes('foo')) ||
          localStorage.getItem('chrome:intl:debug') === 'true' ||
          !(error.code === ReactIntlErrorCode.MISSING_TRANSLATION)
        ) {
          console.error(error);
        }
      }}
    >
      {children}
    </IntlProvider>
  );
};

export default ChromeCatalogProvider;
