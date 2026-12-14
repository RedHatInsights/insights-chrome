import React from 'react';
import { render, screen } from '@testing-library/react';
import { useRemoteHook, useScalprum } from '@scalprum/react-core';
import { useFlag } from '@unleash/proxy-client-react';
import { ITLess } from '../../utils/common';
import StandaloneFullscreenHost, { HideDuringStandalone } from './StandaloneFullscreenHost';

jest.mock('@scalprum/react-core', () => ({
  ScalprumComponent: (props: { scope: string; module: string }) => <div data-testid="host" data-scope={props.scope} data-module={props.module} />,
  useRemoteHook: jest.fn(),
  useScalprum: jest.fn(),
}));
jest.mock('@unleash/proxy-client-react', () => ({ useFlag: jest.fn() }));
jest.mock('../../utils/common', () => ({ ITLess: jest.fn() }));

describe('StandaloneFullscreenHost', () => {
  beforeEach(() => {
    jest.mocked(useFlag).mockReturnValue(true);
    jest.mocked(useScalprum).mockReturnValue(true);
    jest.mocked(ITLess).mockReturnValue(false);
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
