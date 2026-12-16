import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import BetaInfoModal from './BetaInfoModal';

jest.unmock('react-intl');

describe('BetaInfoModal', () => {
  const defaultProps = {
    isOpen: true,
    toggleOpen: jest.fn(),
    onAccept: jest.fn(),
  };

  const renderModal = (isOpen = true) =>
    render(
      <IntlProvider locale="en">
        <BetaInfoModal {...defaultProps} isOpen={isOpen} />
      </IntlProvider>
    );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render modal with aria-label for accessibility', () => {
    renderModal();
    expect(screen.getByRole('dialog', { name: 'Preview information' })).toBeInTheDocument();
  });

  it('should render Preview heading', () => {
    renderModal();
    expect(screen.getByRole('heading', { name: /Preview/i })).toBeInTheDocument();
  });

  it('should render the complete English description with an inline link', () => {
    renderModal();
    expect(screen.getByText(/You can enable Preview mode/i).textContent).toBe(
      'You can enable Preview mode to try out upcoming features that are in technology preview. Learn more.'
    );
  });

  it('should render Learn more link', () => {
    renderModal();
    const link = screen.getByRole('link', { name: /Learn more/i });
    expect(link).toHaveAttribute('href', 'https://access.redhat.com/support/policy/updates/hybridcloud-console/lifecycle');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer');
  });

  it('should render Turn on and Cancel buttons', () => {
    renderModal();
    expect(screen.getByRole('button', { name: 'Turn on' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });

  it('should call onAccept when Turn on is clicked', async () => {
    renderModal();
    await userEvent.click(screen.getByRole('button', { name: 'Turn on' }));
    expect(defaultProps.onAccept).toHaveBeenCalledTimes(1);
  });

  it('should call toggleOpen(false) when Cancel is clicked', async () => {
    renderModal();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(defaultProps.toggleOpen).toHaveBeenCalledWith(false);
  });

  it('should not render modal when isOpen is false', () => {
    renderModal(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
