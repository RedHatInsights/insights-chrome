import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import BetaInfoModal from './BetaInfoModal';

jest.unmock('react-intl');

it('interpolates a navigation link name into the Preview-only heading', () => {
  render(
    <IntlProvider locale="en" messages={{ previewOnlyFeatureTitle: 'Preview only: {feature}' }}>
      <BetaInfoModal isOpen menuItemClicked="Example feature" onClick={jest.fn()} onCancel={jest.fn()} />
    </IntlProvider>
  );

  expect(screen.getByRole('heading', { name: 'Preview only: Example feature' })).toBeInTheDocument();
});
