import type { SharedRouter } from './router-compatibility';

type Router = typeof import('react-router-dom');
type RouterFactory = () => SharedRouter;
type RouterProvider = {
  get: () => RouterFactory | Promise<RouterFactory>;
  loaded?: number;
};

type RouterShareScope = { 'react-router-dom'?: Record<string, RouterProvider> };

const installed = new WeakSet<RouterProvider>();

/** Install on Webpack's registered provider, rather than replacing the version map. */
export async function installRouterProvider(scope: RouterShareScope, version: string, raw: Router, wrap: (router: Router) => SharedRouter) {
  const provider = scope['react-router-dom']?.[version];
  if (!provider?.loaded) {
    throw new Error(`Chrome did not consume the registered react-router-dom ${version} provider before bootstrap`);
  }
  if (installed.has(provider)) {
    return;
  }
  const registered = (await provider.get())();
  if (registered.UNSAFE_RouteContext !== raw.UNSAFE_RouteContext) {
    throw new Error(`Chrome and the registered react-router-dom ${version} provider do not share a router context`);
  }
  // Concurrent bootstrap callers can both await the same raw factory.
  if (!installed.has(provider)) {
    const wrapped = wrap(raw);
    provider.get = () => () => wrapped;
    installed.add(provider);
  }
}
