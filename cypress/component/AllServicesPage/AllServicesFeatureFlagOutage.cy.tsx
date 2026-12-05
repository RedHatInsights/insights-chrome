import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { IntlProvider } from 'react-intl';
import { Provider as JotaiProvider, createStore } from 'jotai';
import { ScalprumProvider } from '@scalprum/react-core';
import { ChromeUser } from '@redhat-cloud-services/types';
import AllServices from '../../../src/layouts/AllServices';
import { FeatureFlagsProvider } from '../../../src/components/FeatureFlags';
import ChromeAuthContext from '../../../src/auth/ChromeAuthContext';
import { useInitVisibleBundles } from '../../../src/state/atoms/visibleBundlesAtom';
import { getVisibilityFunctions, initializeVisibilityFunctions } from '../../../src/utils/VisibilitySingleton';
import userFixture from '../../fixtures/testUser.json';
import { clearVisibilityTestState } from '../helpers/DegradedVisibilityHarness';

const VisibleBundlesInitializer = () => {
  useInitVisibleBundles();
  return null;
};

describe('All Services during a feature-flag outage', () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
    initializeVisibilityFunctions({
      isPreview: false,
      getToken: () => Promise.resolve('mock-token-from-visibility'),
      getUser: () => Promise.resolve(userFixture as unknown as ChromeUser),
      getUserPermissions: () => Promise.resolve([]),
    });

    cy.intercept('GET', '**/api/featureflags/v0*', { statusCode: 503, body: 'unavailable' }).as('featureFlags');
    cy.intercept('POST', '**/api/featureflags/v0/client/*', { statusCode: 200, body: {} });
    cy.intercept('GET', '**/services/services-generated.json*', {
      body: [
        {
          title: 'Outage test services',
          links: [
            { title: 'Unaffected service', href: '/unaffected-service' },
            { title: 'Flag enabled service', href: '/flag-enabled-service', permissions: { method: 'featureFlag', args: ['outage-test.enabled', true] } },
          ],
        },
      ],
    }).as('serviceTiles');
    cy.intercept('GET', '**/*-navigation.json*', { body: { id: 'insights', title: 'Insights', navItems: [] } });
    cy.intercept('http://localhost:8080/entry?cacheBuster=*', '');
    cy.intercept('http://localhost:8080/foo/bar.json', { foo: { entry: ['/entry'] } });
    cy.intercept('http://localhost:8080/api/chrome-service/v1/static/stable/stage/search/search-index.json', { body: [] });
    cy.intercept('http://localhost:8080/api/chrome-service/v1/static/search-index-generated.json', { body: [] });

    return clearVisibilityTestState();
  });

  it('renders the cold All Services route and unaffected links after an Unleash 503', () => {
    const visibilityFunctions = getVisibilityFunctions();

    cy.mount(
      <JotaiProvider store={store}>
        <ChromeAuthContext.Provider
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          // @ts-ignore
          value={{ user: userFixture as unknown as ChromeUser }}
        >
          <ScalprumProvider
            config={{}}
            api={{
              chrome: {
                visibilityFunctions,
                auth: { getUser: () => Promise.resolve(userFixture as unknown as ChromeUser) },
              },
            }}
          >
            <FeatureFlagsProvider>
              <VisibleBundlesInitializer />
              <IntlProvider locale="en">
                <MemoryRouter initialEntries={['/allservices']}>
                  <Routes>
                    <Route path="/allservices" element={<AllServices />} />
                  </Routes>
                </MemoryRouter>
              </IntlProvider>
            </FeatureFlagsProvider>
          </ScalprumProvider>
        </ChromeAuthContext.Provider>
      </JotaiProvider>
    );

    cy.wait('@featureFlags').its('response.statusCode').should('eq', 503);
    cy.wait('@serviceTiles');
    cy.get('h2').contains('All Services').should('be.visible');
    cy.contains('Unaffected service').should('be.visible');
    cy.contains('Flag enabled service').should('not.exist');
    cy.contains('Something went wrong').should('not.exist');
  });
});
