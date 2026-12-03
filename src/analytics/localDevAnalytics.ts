// Keep local development from consuming Amplitude budget or polluting Dataverse.
// The localStorage key opts in to testing analytics locally.
export function shouldBlockLocalDevAnalytics(): boolean {
  return window.location.hostname.endsWith('.foo.redhat.com') && localStorage.getItem('chrome:analytics:local-dev') !== 'true';
}
