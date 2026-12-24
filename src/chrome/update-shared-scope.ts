import { getSharedScope, initSharedScope } from '@scalprum/core';
import * as router from 'react-router-dom';
import { version } from 'react-router-dom/package.json';
import preloadModule from './preload-ui-module';
import { createLegacySharedRouter } from './router-compatibility';
import { installRouterProvider } from './router-share-provider';

export async function updateSharedScope() {
  await initSharedScope();
  await installRouterProvider(getSharedScope(), version, router, (raw) => createLegacySharedRouter(raw, preloadModule));
}
