import { strictEqual } from 'node:assert';
import * as raw from 'react-router-dom';
import { version } from 'react-router-dom/package.json';
import { createLegacySharedRouter } from '../../src/chrome/router-compatibility';
import { installRouterProvider } from '../../src/chrome/router-share-provider';

declare const __webpack_init_sharing__: (name: string) => Promise<void>;
declare const __webpack_share_scopes__: Record<string, Parameters<typeof installRouterProvider>[0]>;

export { raw };

export async function prepareHost() {
  await __webpack_init_sharing__('default');
  const scope = __webpack_share_scopes__.default;
  let wraps = 0;
  const install = () =>
    installRouterProvider(scope, version, raw, (router) => {
      wraps++;
      return createLegacySharedRouter(router, () => {});
    });
  // Both concurrent initialization and later re-entry must leave one wrapper.
  await Promise.all([install(), install()]);
  const installedGet = scope['react-router-dom']?.[version].get;
  await install();
  strictEqual(wraps, 1);
  strictEqual(scope['react-router-dom']?.[version].get, installedGet);
  return scope;
}
