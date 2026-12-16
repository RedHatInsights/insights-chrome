import { render, screen, within } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import NotEntitledModal from './index';

jest.unmock('react-intl');

describe('NotEntitledModal', () => {
  it('formats the complete entitlement message with its paragraph breaks and actions', () => {
    render(
      <IntlProvider
        locale="fr"
        onError={(error) => {
          if (error.code !== 'MISSING_TRANSLATION') throw error;
        }}
        messages={{
          entitlementInsightsTitle: 'Votre abonnement comprend Red Hat Insights.',
          entitlementInsightsBody:
            'Premier paragraphe.<paragraphBreak></paragraphBreak>Deuxième paragraphe.<paragraphBreak></paragraphBreak>Dernier paragraphe.',
          entitlementRequestTrial: 'Demander un essai',
        }}
      >
        <MemoryRouter initialEntries={['/?not_entitled=insights']}>
          <NotEntitledModal />
        </MemoryRouter>
      </IntlProvider>
    );

    const modal = screen.getByRole('dialog', { name: 'Votre abonnement comprend Red Hat Insights.' });
    expect(within(modal).getByRole('heading', { name: 'Votre abonnement comprend Red Hat Insights.' })).toBeInTheDocument();
    const body = modal.querySelector('.chr-c-error-modal__content--body');
    expect(body?.innerHTML).toBe('Premier paragraphe.<br><br>Deuxième paragraphe.<br><br>Dernier paragraphe.');
    expect(within(modal).getByRole('button', { name: 'Demander un essai' })).toBeInTheDocument();
  });
});
