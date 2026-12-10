import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import ServiceTile from './ServiceTile';
import useFavoritePagesWrapper from '../../hooks/useFavoritePagesWrapper';

jest.unmock('react-intl');
jest.mock('../../hooks/useFavoritePagesWrapper');
jest.mock('../ChromeLink', () => ({
  __esModule: true,
  default: ({ href, children, isExternal: _isExternal, ...props }: React.PropsWithChildren<{ href: string; isExternal?: boolean }>) => (
    <a href={href} data-quickstart-id="iam_user-access_groups" {...props}>
      {children}
    </a>
  ),
}));

it('renders the unfavorite action alongside the service link', () => {
  const unfavoritePage = jest.fn();
  jest.mocked(useFavoritePagesWrapper).mockReturnValue({ unfavoritePage } as unknown as ReturnType<typeof useFavoritePagesWrapper>);
  const { container } = render(
    <IntlProvider locale="en">
      <ServiceTile name="User Access | Groups" pathname="/iam/user-access/groups" />
    </IntlProvider>
  );

  const link = screen.getByRole('menuitem', { name: 'User Access | Groups' });
  const item = link.closest('li');
  expect(item).not.toBeNull();
  expect(within(link).queryByRole('menuitem', { name: 'Unfavorite User Access | Groups' })).not.toBeInTheDocument();
  const action = within(item as HTMLElement).getByRole('menuitem', { name: 'Unfavorite User Access | Groups' });
  expect(container.querySelector('[data-quickstart-id="iam_user-access_groups"]')).toBe(link);
  fireEvent.click(action);
  expect(unfavoritePage).toHaveBeenCalledWith('/iam/user-access/groups');
});
