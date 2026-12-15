import { act, render, screen } from '@testing-library/react';
import { Provider as JotaiProvider, createStore } from 'jotai';

import { moduleLoadingAtom } from '../../state/atoms/moduleLoadingAtom';
import GlobalLoadingOverlay from './GlobalLoadingOverlay';
import PageLoadingOverlay from './PageLoadingOverlay';

jest.mock('react-intl', () => ({
  ...jest.requireActual('react-intl'),
  useIntl: () => ({ formatMessage: () => 'Loading page' }),
}));

const renderGlobal = (loading: boolean) => {
  const store = createStore();
  store.set(moduleLoadingAtom, loading);
  return {
    store,
    ...render(
      <JotaiProvider store={store}>
        <GlobalLoadingOverlay />
      </JotaiProvider>
    ),
  };
};

describe('PageLoadingOverlay', () => {
  it('announces the loading spinner', () => {
    render(<PageLoadingOverlay />);

    expect(screen.getByRole('progressbar', { name: 'Loading page' })).toBeInTheDocument();
  });

  it('marks the fade state', () => {
    const { container } = render(<PageLoadingOverlay done />);

    expect(container.querySelector('.chr-c-page-loading-overlay--done')).toBeInTheDocument();
  });
});

describe('GlobalLoadingOverlay', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('fades out and hides when loading clears', () => {
    jest.useFakeTimers();
    const { store } = renderGlobal(true);

    expect(screen.getByRole('progressbar', { name: 'Loading page' })).toBeInTheDocument();

    act(() => {
      store.set(moduleLoadingAtom, false);
    });
    act(() => {
      jest.advanceTimersByTime(500);
    });

    expect(screen.queryByRole('progressbar', { name: 'Loading page' })).not.toBeInTheDocument();
  });

  it('shows again when a new module starts loading', () => {
    const { store } = renderGlobal(false);

    expect(screen.queryByRole('progressbar', { name: 'Loading page' })).not.toBeInTheDocument();

    act(() => {
      store.set(moduleLoadingAtom, true);
    });

    expect(screen.getByRole('progressbar', { name: 'Loading page' })).toBeInTheDocument();
  });
});
