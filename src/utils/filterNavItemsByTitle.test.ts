import filterNavItemsByTitle from './filterNavItemsByTitle';

const localizedItem = { title: 'Utilisateurs', sourceTitle: 'Users' };

it.each(['users', 'utilisateurs'])('matches a localized item for %s', (search) => {
  expect(filterNavItemsByTitle([localizedItem], search)).toEqual([localizedItem]);
});

it('keeps a nested item matched only by its English title under its parent', () => {
  const parent = { title: 'Access management', navItems: [localizedItem, { title: 'Roles' }] };
  expect(filterNavItemsByTitle([parent], 'users')).toEqual([{ ...parent, navItems: [localizedItem] }]);
});

it('still filters items without a source title by their display title', () => {
  const item = { title: 'Roles' };
  expect(filterNavItemsByTitle([item, { title: 'Groups' }], 'ole')).toEqual([item]);
});
