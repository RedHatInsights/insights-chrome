import { render } from '@testing-library/react';
import { Provider as JotaiProvider, createStore } from 'jotai';
import { MemoryRouter } from 'react-router-dom';

import { moduleLoadingAtom } from '../../state/atoms/moduleLoadingAtom';
import LoadingProgressBar from './LoadingProgressBar';

const renderBar = (appLoading: boolean) => {
  const store = createStore();
  store.set(moduleLoadingAtom, appLoading);
  return render(
    <JotaiProvider store={store}>
      <MemoryRouter>
        <LoadingProgressBar />
      </MemoryRouter>
    </JotaiProvider>
  );
};

it('renders an idle progress bar', () => {
  const { container } = renderBar(false);

  const bar = container.querySelector('.chr-c-loading-progress');
  expect(bar).toBeInTheDocument();
  expect(bar).toHaveClass('chr-c-loading-progress--idle');
});

it('is hidden while the global app overlay is active', () => {
  const { container } = renderBar(true);

  expect(container.querySelector('.chr-c-loading-progress')).toBeNull();
});
