import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SearchInput from './SearchInput';
import { localQuery } from '../../utils/localSearch';
import { useSegment } from '../../analytics/useSegment';

jest.mock('../../analytics/useSegment');

jest.mock('../../state/atoms/localSearchAtom', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { atom } = require('jotai');
  return { asyncLocalOrama: atom({}) };
});

jest.mock('../../utils/localSearch', () => ({
  localQuery: jest.fn(),
}));

const SEARCH_TOGGLE_ARIA_LABEL = 'Expandable search input toggle';

const mockLocalQuery = localQuery as jest.MockedFunction<typeof localQuery>;

const renderSearchInput = () =>
  render(
    <MemoryRouter>
      <SearchInput onStateChange={jest.fn()} />
    </MemoryRouter>
  );

describe('SearchInput analytics data attributes', () => {
  beforeEach(() => {
    (useSegment as jest.Mock).mockReturnValue({ ready: false, analytics: undefined });
    mockLocalQuery.mockResolvedValue([
      {
        id: 'patch-packages',
        title: '<mark>Pack</mark>ages',
        bundleTitle: '[RHEL]',
        description: 'Packages description',
        pathname: '/insights/patch/packages',
      },
      {
        id: 'external-docs',
        title: 'Package docs',
        bundleTitle: '',
        description: 'Docs description',
        pathname: 'https://docs.redhat.com/packages',
        isExternal: true,
      },
    ]);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should tag the collapsed search icon', async () => {
    renderSearchInput();
    const toggle = await screen.findByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL });
    await waitFor(() => expect(toggle).toHaveAttribute('data-analytics-linktype', 'uiElement'));
    expect(toggle).toHaveAttribute('data-analytics-category', 'search');
    expect(toggle).toHaveAttribute('data-analytics-text', 'search icon');
  });

  it('should not tag the toggle while it acts as a close button', async () => {
    renderSearchInput();
    fireEvent.click(await screen.findByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL }));
    await waitFor(() => expect(screen.getByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL })).toHaveAttribute('aria-expanded', 'true'));
    const closeToggle = screen.getByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL });
    expect(closeToggle).not.toHaveAttribute('data-analytics-linktype');
    expect(closeToggle).not.toHaveAttribute('data-analytics-category');
    expect(closeToggle).not.toHaveAttribute('data-analytics-text');
  });

  it('should re-tag the search icon after collapsing again', async () => {
    renderSearchInput();
    fireEvent.click(await screen.findByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL }));
    await waitFor(() => expect(screen.getByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL })).toHaveAttribute('aria-expanded', 'true'));
    fireEvent.click(screen.getByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL }));
    await waitFor(() => expect(screen.getByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL })).toHaveAttribute('data-analytics-text', 'search icon'));
  });

  it('should tag internal and external search result links with the search term', async () => {
    renderSearchInput();
    fireEvent.click(await screen.findByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL }));
    const input = await screen.findByPlaceholderText('Search for services');
    await act(async () => {
      fireEvent.change(input, { target: { value: 'pack' } });
    });
    expect(mockLocalQuery).toHaveBeenCalled();
    // open the results menu
    await act(async () => {
      fireEvent.keyDown(input, { key: 'ArrowDown' });
    });

    const internalLink = await screen.findByRole('menuitem', { name: /Packages/ });
    expect(internalLink.tagName).toBe('A');
    expect(internalLink).toHaveAttribute('href', '/insights/patch/packages');
    expect(internalLink).toHaveAttribute('data-analytics-linktype', 'uiElement');
    expect(internalLink).toHaveAttribute('data-analytics-category', 'search result: pack');
    expect(internalLink).toHaveAttribute('data-analytics-text', 'Packages | RHEL');

    const externalLink = screen.getByRole('menuitem', { name: /Package docs/ });
    expect(externalLink.tagName).toBe('A');
    expect(externalLink).toHaveAttribute('data-analytics-linktype', 'uiElement');
    expect(externalLink).toHaveAttribute('data-analytics-category', 'search result: pack');
    expect(externalLink).toHaveAttribute('data-analytics-text', 'Package docs');
  });

  it('should not show results without their search term after collapsing and reopening', async () => {
    renderSearchInput();
    fireEvent.click(await screen.findByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL }));
    const input = await screen.findByPlaceholderText('Search for services');
    await act(async () => {
      fireEvent.change(input, { target: { value: 'pack' } });
    });

    // collapse, then reopen
    fireEvent.click(screen.getByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL }));
    await waitFor(() => expect(screen.getByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL })).toHaveAttribute('aria-expanded', 'false'));
    fireEvent.click(screen.getByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL }));
    const reopenedInput = await screen.findByPlaceholderText('Search for services');
    expect(reopenedInput).toHaveValue('');
    await act(async () => {
      fireEvent.keyDown(reopenedInput, { key: 'ArrowDown' });
    });

    // results produced by "pack" must not be rendered under an empty term
    expect(screen.queryByRole('menuitem', { name: /Packages/ })).not.toBeInTheDocument();
    expect(document.querySelector('[data-analytics-category="search result: "]')).toBeNull();
  });

  it('should ignore stale replies when requests resolve out of order', async () => {
    type QueryResult = Awaited<ReturnType<typeof localQuery>>;
    const resolvers: Record<string, (value: QueryResult) => void> = {};
    mockLocalQuery.mockImplementation(
      (_db, term) =>
        new Promise<QueryResult>((resolve) => {
          resolvers[term] = resolve;
        })
    );

    renderSearchInput();
    fireEvent.click(await screen.findByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL }));
    const input = await screen.findByPlaceholderText('Search for services');
    await act(async () => {
      fireEvent.change(input, { target: { value: 'pa' } });
    });
    await act(async () => {
      fireEvent.change(input, { target: { value: 'pac' } });
    });

    // newer request resolves first, older one resolves last
    await act(async () => {
      resolvers['pac']([{ id: 'pac-item', title: 'Pac item', bundleTitle: '', description: '', pathname: '/pac' }]);
    });
    await act(async () => {
      resolvers['pa']([{ id: 'pa-item', title: 'Pa item', bundleTitle: '', description: '', pathname: '/pa' }]);
    });
    await act(async () => {
      fireEvent.keyDown(input, { key: 'ArrowDown' });
    });

    const link = await screen.findByRole('menuitem', { name: /Pac item/ });
    expect(input).toHaveValue('pac');
    expect(link).toHaveAttribute('data-analytics-category', 'search result: pac');
    expect(screen.queryByRole('menuitem', { name: /^Pa item/ })).not.toBeInTheDocument();
  });

  it('should not repopulate results when a request resolves after the input is collapsed', async () => {
    type QueryResult = Awaited<ReturnType<typeof localQuery>>;
    let resolveQuery: (value: QueryResult) => void = () => undefined;
    mockLocalQuery.mockImplementation(
      () =>
        new Promise<QueryResult>((resolve) => {
          resolveQuery = resolve;
        })
    );

    renderSearchInput();
    fireEvent.click(await screen.findByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL }));
    const input = await screen.findByPlaceholderText('Search for services');
    await act(async () => {
      fireEvent.change(input, { target: { value: 'pack' } });
    });

    // collapsing the expandable input clears the search value while the request is still in flight
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL }));
    });
    await waitFor(() => expect(screen.getByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL })).toHaveAttribute('aria-expanded', 'false'));

    await act(async () => {
      resolveQuery([{ id: 'late-item', title: 'Late item', bundleTitle: '', description: '', pathname: '/late' }]);
    });

    fireEvent.click(screen.getByRole('button', { name: SEARCH_TOGGLE_ARIA_LABEL }));
    const reopenedInput = await screen.findByPlaceholderText('Search for services');
    expect(reopenedInput).toHaveValue('');
    await act(async () => {
      fireEvent.keyDown(reopenedInput, { key: 'ArrowDown' });
    });

    expect(screen.queryByRole('menuitem', { name: /Late item/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});
