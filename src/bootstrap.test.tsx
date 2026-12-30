import React, { type PropsWithChildren } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { act, screen } from '@testing-library/react';
import * as router from 'react-router-dom';
import { version } from 'react-router-dom/package.json';

jest.mock('@patternfly/quickstarts', () => ({}));
jest.mock('@sentry/react', () => ({ captureException: jest.fn() }));
jest.mock('./auth/OIDCConnector/OIDCProvider', () => ({ __esModule: true, default: ({ children }: PropsWithChildren) => children }));
jest.mock('./components/AppPlaceholder', () => ({ __esModule: true, default: () => null }));
jest.mock('./hooks/useSessionConfig', () => ({ __esModule: true, default: () => ({ configLoaded: true }) }));
jest.mock('./components/ConfigCacheDegradedStateBridge/ConfigCacheDegradedStateBridge', () => ({ __esModule: true, default: () => null }));

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

type Router = typeof router;
type RouterFactory = () => Router;
type Provider = { loaded?: number; get: () => RouterFactory | Promise<RouterFactory> };

let root: Root | undefined;
let entry: HTMLElement;
const mountedApp = jest.fn(() => <main>Chrome app mounted</main>);
const globals = globalThis as typeof globalThis & {
  __webpack_init_sharing__?: (scope: string) => Promise<void>;
  __webpack_share_scopes__: { default: { 'react-router-dom'?: Record<string, Provider> } };
};
const originalInit = globals.__webpack_init_sharing__;
const originalScopes = globals.__webpack_share_scopes__;

beforeEach(() => {
  entry = document.createElement('div');
  entry.id = 'chrome-entry';
  document.body.appendChild(entry);
  mountedApp.mockClear();
  // Keep one React instance when re-evaluating the real bootstrap module.
  jest.doMock('react', () => React);
  jest.doMock('react-router-dom', () => router);
  jest.doMock('react-dom/client', () => ({
    createRoot: (container: HTMLElement) => {
      root = createRoot(container);
      return root;
    },
  }));
  jest.doMock('./components/RootApp', () => ({ __esModule: true, default: mountedApp }));
});

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  entry.remove();
  document.getElementById('trustarc')?.remove();
  globals.__webpack_init_sharing__ = originalInit;
  globals.__webpack_share_scopes__ = originalScopes;
  jest.restoreAllMocks();
});

async function startChrome(provider: Provider, initialize: Promise<void>) {
  globals.__webpack_init_sharing__ = jest.fn(() => initialize);
  globals.__webpack_share_scopes__ = { default: { 'react-router-dom': { [version]: provider } } };
  await act(async () => {
    await jest.isolateModulesAsync(async () => {
      await import('./bootstrap');
    });
  });
}

it('does not mount Chrome until Webpack initialization and router provider registration both finish', async () => {
  const initialization = deferred<void>();
  const factory = deferred<RouterFactory>();
  const getRawRouter = jest.fn(() => factory.promise);
  const provider: Provider = { loaded: 1, get: getRawRouter };
  await startChrome(provider, initialization.promise);
  expect(mountedApp).not.toHaveBeenCalled();
  expect(getRawRouter).not.toHaveBeenCalled();

  await act(async () => initialization.resolve());
  expect(getRawRouter).toHaveBeenCalledTimes(1);
  expect(mountedApp).not.toHaveBeenCalled();

  await act(async () => factory.resolve(() => router));
  expect(screen.getByRole('main')).toHaveTextContent('Chrome app mounted');
  const registered = (await provider.get())();
  expect(registered.UNSAFE_RouteContext).toBe(router.UNSAFE_RouteContext);
  expect(registered.Link).not.toBe(router.Link);
});

it.each([
  ['share initialization rejects', /Webpack share initialization failed/],
  ['the provider is not loaded', /did not consume the registered/],
  ['the provider has a different context', /do not share a router context/],
] as const)('renders the Chrome error boundary without mounting the app when %s', async (failure, expectedError) => {
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
  const initialization = deferred<void>();
  const otherRouteContext = React.createContext<React.ContextType<typeof router.UNSAFE_RouteContext>>({
    outlet: null,
    matches: [],
    isDataRoute: false,
  });
  const provider: Provider = {
    loaded: failure === 'the provider is not loaded' ? undefined : 1,
    get: () => () => (failure === 'the provider has a different context' ? { ...router, UNSAFE_RouteContext: otherRouteContext } : router),
  };
  await startChrome(provider, initialization.promise);
  await act(async () => {
    if (failure === 'share initialization rejects') {
      initialization.reject(new Error('Webpack share initialization failed'));
    } else {
      initialization.resolve();
    }
  });
  expect(screen.getByText('Something went wrong')).toBeVisible();
  expect(screen.getByText(expectedError, { selector: 'p' })).toBeInTheDocument();
  expect(mountedApp).not.toHaveBeenCalled();
});
