import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { getModule } from '@scalprum/core';
import * as Sentry from '@sentry/react';
import { useRemoteHook, useScalprum } from '@scalprum/react-core';
import { useFlag } from '@unleash/proxy-client-react';
import { ITLess } from '../../utils/common';
import StandaloneFullscreenHost, { HideDuringStandalone } from './StandaloneFullscreenHost';

let mockHostFails = false;
let mockHostThrows = false;
jest.mock('@scalprum/core', () => ({ getModule: jest.fn() }));
jest.mock('@sentry/react', () => ({ captureException: jest.fn() }));
jest.mock('@scalprum/react-core', () => ({
  ScalprumComponent: (props: { scope: string; module: string; ErrorComponent: React.ReactElement }) => {
    if (mockHostThrows) throw new Error('Host render failed');
    return mockHostFails ? (
      React.cloneElement(props.ErrorComponent, { error: new Error('Host chunk failed') })
    ) : (
      <div data-testid="host" data-scope={props.scope} data-module={props.module} />
    );
  },
  useRemoteHook: jest.fn(),
  useScalprum: jest.fn(),
}));
jest.mock('@unleash/proxy-client-react', () => ({ useFlag: jest.fn() }));
jest.mock('../../utils/common', () => ({ ITLess: jest.fn() }));

describe('StandaloneFullscreenHost', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockHostFails = false;
    mockHostThrows = false;
    jest.mocked(useFlag).mockReturnValue(true);
    jest.mocked(useScalprum).mockReturnValue(true);
    jest.mocked(ITLess).mockReturnValue(false);
  });

  it('reports a host render failure and recovers the standalone request', async () => {
    mockHostThrows = true;
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const setFullscreenOrigin = jest.fn();
    jest.mocked(getModule).mockResolvedValue({
      getState: () => ({ fullscreenOrigin: 'standalone' }),
      setFullscreenOrigin,
      getInstance: () => ({ subscribe: () => () => undefined }),
    });
    render(<StandaloneFullscreenHost />);
    await waitFor(() => expect(setFullscreenOrigin).toHaveBeenCalledWith(null));
    expect(Sentry.captureException).toHaveBeenCalledWith(expect.objectContaining({ message: 'Host render failed' }), {
      tags: { 'chrome.operation': 'standalone_fullscreen_host' },
    });
    consoleError.mockRestore();
  });

  it('clears current and future standalone requests if the host chunk fails, without clearing panel fullscreen', async () => {
    mockHostFails = true;
    let origin: 'standalone' | 'panel' | null = 'standalone';
    let listener: (() => void) | undefined;
    const unsubscribe = jest.fn();
    const setFullscreenOrigin = jest.fn((value: null) => {
      origin = value;
      listener?.();
    });
    jest.mocked(getModule).mockResolvedValue({
      getState: () => ({ fullscreenOrigin: origin }),
      setFullscreenOrigin,
      getInstance: () => ({
        subscribe: (callback: () => void) => {
          listener = callback;
          return unsubscribe;
        },
      }),
    });
    jest.mocked(useRemoteHook).mockImplementation(() => ({ hookResult: origin }) as ReturnType<typeof useRemoteHook>);
    const view = () => (
      <>
        <StandaloneFullscreenHost />
        <HideDuringStandalone>Legacy launcher</HideDuringStandalone>
      </>
    );
    const { unmount, rerender } = render(view());
    expect(screen.queryByText('Legacy launcher')).not.toBeInTheDocument();
    await waitFor(() => expect(setFullscreenOrigin).toHaveBeenCalledTimes(1));
    rerender(view());
    expect(screen.getByText('Legacy launcher')).toBeInTheDocument();
    expect(getModule).toHaveBeenCalledWith('virtualAssistant', './state/globalState', 'VirtualAssistantStateSingleton');
    expect(Sentry.captureException).toHaveBeenCalledWith(expect.any(Error), { tags: { 'chrome.operation': 'standalone_fullscreen_host' } });
    act(() => {
      origin = 'panel';
      listener?.();
    });
    expect(setFullscreenOrigin).toHaveBeenCalledTimes(1);
    act(() => {
      origin = 'standalone';
      listener?.();
    });
    expect(setFullscreenOrigin).toHaveBeenCalledTimes(2);
    unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('mounts the Astro host once independently of the panel flag', () => {
    render(<StandaloneFullscreenHost />);
    expect(screen.getAllByTestId('host')).toHaveLength(1);
    expect(screen.getByTestId('host')).toHaveAttribute('data-scope', 'virtualAssistant');
    expect(screen.getByTestId('host')).toHaveAttribute('data-module', './StandaloneFullscreenHost');
    expect(useFlag).toHaveBeenCalledWith('platform.va.environment.enabled');
  });

  it.each(['unavailable', 'itless', 'not initialized'])('does not load Astro when %s', (reason) => {
    if (reason === 'unavailable') jest.mocked(useFlag).mockReturnValue(false);
    if (reason === 'itless') jest.mocked(ITLess).mockReturnValue(true);
    if (reason === 'not initialized') jest.mocked(useScalprum).mockReturnValue(false);
    render(<StandaloneFullscreenHost />);
    expect(screen.queryByTestId('host')).not.toBeInTheDocument();
  });

  it('uses Astro fullscreen origin and restores children on dismissal', () => {
    jest.mocked(useRemoteHook).mockReturnValue({ hookResult: null } as ReturnType<typeof useRemoteHook>);
    const { rerender } = render(<HideDuringStandalone>Existing assistant</HideDuringStandalone>);
    expect(screen.getByText('Existing assistant')).toBeInTheDocument();
    expect(useRemoteHook).toHaveBeenCalledWith({ scope: 'virtualAssistant', module: './state/globalState', importName: 'useFullscreenOrigin' });
    jest.mocked(useRemoteHook).mockReturnValue({ hookResult: 'standalone' } as ReturnType<typeof useRemoteHook>);
    rerender(<HideDuringStandalone>Existing assistant</HideDuringStandalone>);
    expect(screen.queryByText('Existing assistant')).not.toBeInTheDocument();
    rerender(<HideDuringStandalone enabled={false}>Existing assistant</HideDuringStandalone>);
    expect(screen.getByText('Existing assistant')).toBeInTheDocument();
    jest.mocked(useRemoteHook).mockReturnValue({ hookResult: null } as ReturnType<typeof useRemoteHook>);
    rerender(<HideDuringStandalone>Existing assistant</HideDuringStandalone>);
    expect(screen.getByText('Existing assistant')).toBeInTheDocument();
  });
});
