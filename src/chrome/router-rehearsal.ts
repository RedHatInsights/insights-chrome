// A rehearsal build must never turn on a router flag on a production or unknown host.
export function routerRehearsalFlags(mode: string | undefined, environment: string) {
  const stage = environment === 'stage' || environment === 'frhStage' || environment === 'scr';
  return { v7_relativeSplatPath: stage && mode === 'splat', v7_startTransition: stage && mode === 'transition' };
}
