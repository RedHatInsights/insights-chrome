import React from 'react';
import { useAtomValue } from 'jotai';
import { languageAtom } from '../../state/atoms/languageAtom';
import ChromeCatalogProvider from './ChromeCatalogProvider';

/** Wires the shell's resolved console language into react-intl and the document. */
export const ChromeIntlProvider = ({ children }: React.PropsWithChildren) => {
  const language = useAtomValue(languageAtom);
  return (
    <ChromeCatalogProvider language={language} syncDocumentLanguage>
      {children}
    </ChromeCatalogProvider>
  );
};

export default ChromeIntlProvider;
