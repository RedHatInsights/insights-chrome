/**
 * @jest-environment-options {"url": "https://stage.foo.redhat.com:1337/insights"}
 */
import { HYDRA_SEARCH_URL_OVERRIDE_KEY, buildHydraSearchUrl, getHydraSearchBaseUrl } from './hydraSearch';

jest.mock('../components/FeatureFlags/unleashClient', () => ({
  unleashClientExists: jest.fn(() => false),
  getUnleashClient: jest.fn(),
}));

describe('hydraSearch on the webpack dev server', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('calls the stage Hydra endpoint directly instead of the dev server origin', () => {
    expect(getHydraSearchBaseUrl().toString()).toBe('https://access.stage.redhat.com/hydra/rest/search/platform/portal');
    expect(buildHydraSearchUrl('inventory').origin).toBe('https://access.stage.redhat.com');
  });

  it('still honors an explicit endpoint override', () => {
    localStorage.setItem(HYDRA_SEARCH_URL_OVERRIDE_KEY, 'https://access.redhat.com/hydra/rest/search/platform/portal');
    expect(getHydraSearchBaseUrl().origin).toBe('https://access.redhat.com');
  });
});
