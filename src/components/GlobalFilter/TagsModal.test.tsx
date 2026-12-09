import React from 'react';
import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import TagsModal from './TagsModal';

jest.unmock('react-intl');

it('keeps the tab label entirely in English while the dialog title is translated', () => {
  render(
    <IntlProvider
      locale="fr"
      messages={{ selectTagsOrSIDs: 'Sélectionnez une ou plusieurs étiquettes', tagsModalTabName: 'étiquettes' }}
      onError={(error) => {
        if (error.code !== 'MISSING_TRANSLATION') throw error;
      }}
    >
      <TagsModal isOpen filterTagsBy="" toggleModal={jest.fn()} onApplyTags={jest.fn()} />
    </IntlProvider>
  );

  expect(screen.getByRole('heading', { name: 'Sélectionnez une ou plusieurs étiquettes' })).toBeInTheDocument();
  expect(screen.getByRole('tab')).toHaveAccessibleName('All tags');
});
