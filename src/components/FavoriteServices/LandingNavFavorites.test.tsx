import React from 'react';
import { render, screen } from '@testing-library/react';
import { FormattedMessage, IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import { ScalprumProvider } from '@scalprum/react-core';
import englishCatalog from '../../locales/en.json';
import frenchCatalog from '../../locales/fr.json';
import LandingNavFavorites from './LandingNavFavorites';

jest.unmock('react-intl');

jest.mock('../../hooks/useFavoritedServices', () => ({
  __esModule: true,
  default: () => [{ name: 'Notifications', pathname: '/user-preferences/notifications' }],
}));

const SCALPRUM_CONFIG = {};

const favorites = (chrome: { locale?: string; language?: string }) => (
  <ScalprumProvider config={SCALPRUM_CONFIG} api={{ chrome }}>
    <IntlProvider locale="en" messages={{ someTenantId: 'Tenant text', userPreferences: 'Tenant preferences' }}>
      <FormattedMessage id="someTenantId" />
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <LandingNavFavorites />
      </MemoryRouter>
    </IntlProvider>
  </ScalprumProvider>
);

describe('federated LandingNavFavorites', () => {
  it('uses Chrome catalogs and follows the live Chrome language without changing the document', async () => {
    const html = document.documentElement;
    const originalLang = html.lang;
    const originalConsoleLanguage = html.dataset.consoleLanguage;
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      html.lang = 'de';
      html.dataset.consoleLanguage = 'de';
      const { rerender } = render(favorites({ language: 'fr' }));
      expect(screen.getByText(englishCatalog.userPreferences)).toBeInTheDocument();
      expect(html.lang).toBe('de');
      expect(html.dataset.consoleLanguage).toBe('de');

      expect(await screen.findByText(frenchCatalog.userPreferences)).toBeInTheDocument();
      expect(screen.queryByText(englishCatalog.userPreferences)).not.toBeInTheDocument();
      expect(screen.queryByText('Tenant preferences')).not.toBeInTheDocument();
      expect(screen.getByText('Tenant text')).toBeInTheDocument();
      expect(html.lang).toBe('de');
      expect(html.dataset.consoleLanguage).toBe('de');

      rerender(favorites({ language: 'en' }));
      expect(screen.getByText(englishCatalog.userPreferences)).toBeInTheDocument();
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      html.lang = originalLang;
      if (originalConsoleLanguage === undefined) delete html.dataset.consoleLanguage;
      else html.dataset.consoleLanguage = originalConsoleLanguage;
      consoleError.mockRestore();
    }
  });

  it('uses the French catalog when Chrome reports a French locale', async () => {
    render(favorites({ locale: 'fr' }));
    expect(await screen.findByText(frenchCatalog.userPreferences)).toBeInTheDocument();
  });

  it('prefers Chrome locale over language when both are present', async () => {
    const { rerender } = render(favorites({ locale: 'fr' }));
    expect(await screen.findByText(frenchCatalog.userPreferences)).toBeInTheDocument();

    rerender(favorites({ locale: 'en', language: 'fr' }));
    expect(screen.getByText(englishCatalog.userPreferences)).toBeInTheDocument();
    expect(screen.queryByText(frenchCatalog.userPreferences)).not.toBeInTheDocument();
  });

  it.each([
    ['an unsupported language', { language: 'es' }],
    ['no language', {}],
  ])('falls back to English when Chrome reports %s', async (_description, chrome) => {
    const { rerender } = render(favorites({ language: 'fr' }));
    expect(await screen.findByText(frenchCatalog.userPreferences)).toBeInTheDocument();

    rerender(favorites(chrome));
    expect(screen.getByText(englishCatalog.userPreferences)).toBeInTheDocument();
    expect(screen.queryByText(frenchCatalog.userPreferences)).not.toBeInTheDocument();
  });
});
