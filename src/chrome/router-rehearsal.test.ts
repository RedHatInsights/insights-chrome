import { routerRehearsalFlags } from './router-rehearsal';

it('can enable one v6 rehearsal at a time on a recognized stage host', () => {
  expect(routerRehearsalFlags('splat', 'stage')).toEqual({ v7_relativeSplatPath: true, v7_startTransition: false });
  expect(routerRehearsalFlags('transition', 'frhStage')).toEqual({ v7_relativeSplatPath: false, v7_startTransition: true });
});

it.each(['prod', 'frh', 'qa', 'unknown'])('keeps both v6 rehearsal flags disabled in %s', (environment) => {
  expect(routerRehearsalFlags('splat', environment)).toEqual({ v7_relativeSplatPath: false, v7_startTransition: false });
});

it.each([undefined, 'splat,transition'])('ignores missing or unsupported stage rehearsal values: %s', (value) => {
  expect(routerRehearsalFlags(value, 'stage')).toEqual({ v7_relativeSplatPath: false, v7_startTransition: false });
});
