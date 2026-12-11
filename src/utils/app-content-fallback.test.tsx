import { render, screen } from '@testing-library/react';
import { useLoadModule } from '@scalprum/react-core';

import { getAppConfig } from '../app-config';
import AppContentFallback from './app-content-fallback';

jest.mock('@scalprum/react-core', () => ({
  useLoadModule: jest.fn(),
}));

jest.mock('../app-config', () => ({
  getAppConfig: jest.fn(),
}));

jest.mock('../hooks/useBundle', () => ({
  getUrl: jest.fn(() => 'lightwell'),
}));

const AppFallback = () => <div>app fallback</div>;

const setConfig = (contentModule: boolean) =>
  (getAppConfig as jest.Mock).mockReturnValue({
    bundleId: 'lightwell',
    loading: {
      content: <div>configured fallback</div>,
      ...(contentModule && { contentModule: { scope: 'lightwellExperience', module: './LoadingFallback' } }),
    },
  });

describe('AppContentFallback', () => {
  beforeEach(() => {
    (useLoadModule as jest.Mock).mockReset();
  });

  it('renders the app-exposed fallback module when it resolves', () => {
    setConfig(true);
    (useLoadModule as jest.Mock).mockReturnValue([AppFallback]);

    render(<AppContentFallback pathname="/lightwell" />);

    expect(screen.getByText('app fallback')).toBeInTheDocument();
    expect(screen.queryByText('configured fallback')).not.toBeInTheDocument();
  });

  it('renders the configured content fallback while the module loads', () => {
    setConfig(true);
    (useLoadModule as jest.Mock).mockReturnValue([undefined]);

    render(<AppContentFallback pathname="/lightwell" />);

    expect(screen.getByText('configured fallback')).toBeInTheDocument();
  });

  it('renders the configured content fallback for apps without a fallback module', () => {
    setConfig(false);

    render(<AppContentFallback pathname="/lightwell/beacon" />);

    expect(screen.getByText('configured fallback')).toBeInTheDocument();
    expect(useLoadModule).not.toHaveBeenCalled();
  });

  it('renders the configured content fallback for app versions that do not expose the module', () => {
    setConfig(true);
    (useLoadModule as jest.Mock).mockReturnValue([undefined, new Error('Module "./LoadingFallback" does not exist in container.')]);

    render(<AppContentFallback pathname="/lightwell" />);

    expect(screen.getByText('configured fallback')).toBeInTheDocument();
  });
});
