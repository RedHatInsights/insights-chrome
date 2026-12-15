import { atom } from 'jotai';

/** True while a federated app is booting; drives the single global overlay. */
export const moduleLoadingAtom = atom(true);

/** Scope of the module route currently mounted, if any. */
export const activeModuleRouteAtom = atom<string | null>(null);
