import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import * as router from 'react-router-dom';
import { createLegacySharedRouter, hacApps } from '../../../src/chrome/router-compatibility';

const { NavLink } = createLegacySharedRouter(router, () => undefined);

describe('RouterOverrides', () => {
  const cases = [
    ...hacApps.map((app) => ({
      name: `Should prefix hacApp link pathname with /hac for ${app}`,
      pathname: `/foo/hac${app}`,
      hasPrefix: true,
    })),
    {
      name: 'Should not prefix hacApp link pathname with "hac" substring somewhere in the pathname',
      pathname: '/foo/hac-e2e-user/application/bar',
      hasPrefix: false,
    },
  ];

  cases.forEach(({ name, pathname, hasPrefix }) => {
    it(name, () => {
      cy.mount(
        <BrowserRouter>
          <Link to={pathname}>navigate</Link>
          <Routes>
            <Route path={pathname} element={<NavLink to="/application-pipeline/workspaces">trigger</NavLink>} />
          </Routes>
        </BrowserRouter>
      );

      cy.contains('navigate').click();
      cy.contains('trigger').should('have.attr', 'href', `${hasPrefix ? '/hac' : ''}/application-pipeline/workspaces`);
    });
  });
});
