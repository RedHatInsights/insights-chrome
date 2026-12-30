import { createRef } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import * as v6 from 'react-router-dom';
import * as v7 from 'react-router-dom-v7';
import { type SharedRouter, createLegacySharedRouter } from './router-compatibility';

type Router = typeof v6;
const group = '/iam/user-access/groups/detail/sample';
const noPreload = () => undefined;

function rbacJourney(host: Router, remote: SharedRouter, future?: v6.MemoryRouterProps['future']) {
  function GroupTabs() {
    const navigate = remote.useNavigate();
    const path = remote.useLocation().pathname;
    const href = remote.useHref('members');
    return (
      <>
        <remote.NavLink to="members">Members</remote.NavLink>
        <output aria-label="Hook href">{href}</output>
        <output aria-label="Current path">{path}</output>
        <button type="button" onClick={() => navigate(-1)}>
          Back
        </button>
        <host.Routes>
          <host.Route path="members" element={<table aria-label="Members table" />} />
          <host.Route path="*" element={<table aria-label="Roles table" />} />
        </host.Routes>
      </>
    );
  }

  render(
    <host.MemoryRouter initialEntries={[`${group}/roles`]} future={future}>
      <host.Routes>
        <host.Route path="/iam/user-access/groups/detail/:groupId/*" element={<GroupTabs />} />
      </host.Routes>
    </host.MemoryRouter>
  );
}

it.each([
  ['stock v6', v6, v6, false],
  ['flagged v6 with Chrome compatibility', v6, createLegacySharedRouter(v6, noPreload), true],
  ['v7 with Chrome compatibility', v7 as unknown as Router, createLegacySharedRouter(v7 as unknown as Router, noPreload), undefined],
])('RBAC Roles → Members uses the sibling route and works with Back on %s', async (_label, host, remote, flag) => {
  rbacJourney(host as Router, remote as SharedRouter, flag === undefined ? undefined : { v7_relativeSplatPath: Boolean(flag), v7_startTransition: true });
  const members = screen.getByRole('link', { name: 'Members' });
  expect(members).toHaveAttribute('href', `${group}/members`);
  expect(screen.getByLabelText('Hook href')).toHaveTextContent(`${group}/members`);
  fireEvent.click(members);
  expect(await screen.findByRole('table', { name: 'Members table' })).toBeInTheDocument();
  expect(screen.queryByRole('table', { name: 'Roles table' })).not.toBeInTheDocument();
  expect(screen.getByLabelText('Current path')).toHaveTextContent(`${group}/members`);
  expect(members).toHaveAttribute('aria-current', 'page');
  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(await screen.findByRole('table', { name: 'Roles table' })).toBeInTheDocument();
});

it('detects the wrong URL and content on stock v7, so the RBAC fixture cannot pass without the compatibility layer', async () => {
  rbacJourney(v7 as unknown as Router, v7 as unknown as Router);
  const members = screen.getByRole('link', { name: 'Members' });
  expect(members).toHaveAttribute('href', `${group}/roles/members`);
  fireEvent.click(members);
  expect(await screen.findByText(`${group}/roles/members`, { selector: '[aria-label="Current path"]' })).toBeInTheDocument();
  expect(screen.queryByRole('table', { name: 'Members table' })).not.toBeInTheDocument();
});

it('preserves the Notifications drawer preference link, its ref, and the shell basename', async () => {
  const remote = createLegacySharedRouter(v6, noPreload);
  const anchor = createRef<HTMLAnchorElement>();
  function Drawer() {
    return (
      <aside aria-label="Notifications drawer">
        <remote.Link ref={anchor} to="/settings/notifications/user-preferences">
          Notification preferences
        </remote.Link>
        <output>{remote.useLocation().pathname}</output>
      </aside>
    );
  }
  render(
    <v6.MemoryRouter basename="/console" initialEntries={['/console/insights/dashboard']} future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
      <v6.Routes>
        <v6.Route path="*" element={<Drawer />} />
      </v6.Routes>
    </v6.MemoryRouter>
  );
  const drawer = within(screen.getByRole('complementary', { name: 'Notifications drawer' }));
  const preferences = drawer.getByRole('link', { name: 'Notification preferences' });
  expect(preferences).toBe(anchor.current);
  expect(preferences).toHaveAttribute('href', '/console/settings/notifications/user-preferences');
  fireEvent.click(preferences);
  expect(await drawer.findByText('/settings/notifications/user-preferences', { selector: 'output' })).toBeInTheDocument();
});

it('keeps Learning Resources query/hash navigation on the current page and preserves navigation state', async () => {
  const remote = createLegacySharedRouter(v6, noPreload);
  function Quickstart() {
    const navigate = remote.useNavigate();
    const location = remote.useLocation();
    return (
      <>
        <button type="button" onClick={() => navigate('?quickstart=welcome#step', { state: { source: 'help-panel' } })}>
          Start quickstart
        </button>
        <output>{`${location.pathname}${location.search}${location.hash} ${location.state?.source ?? ''}`}</output>
      </>
    );
  }
  render(
    <v6.MemoryRouter initialEntries={['/insights/dashboard']} future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
      <v6.Routes>
        <v6.Route path="*" element={<Quickstart />} />
      </v6.Routes>
    </v6.MemoryRouter>
  );
  fireEvent.click(screen.getByRole('button', { name: 'Start quickstart' }));
  expect(await screen.findByText('/insights/dashboard?quickstart=welcome#step help-panel')).toBeInTheDocument();
});

it('matches stock v6 link and resolution semantics over nested, encoded and path-relative destinations', () => {
  const targets: { to: v6.To; relative?: v6.RelativeRoutingType }[] = [
    { to: '.' },
    { to: '' },
    { to: '..' },
    { to: '..', relative: 'path' },
    { to: '../overview/', relative: 'path' },
    { to: { pathname: 'detail/%2F/', search: '?view=summary', hash: '#system' } },
    { to: '#current' },
  ];

  function sample(host: Router, remote: SharedRouter) {
    function Destination({ to, relative }: (typeof targets)[number]) {
      const href = remote.useHref(to, { relative });
      const resolved = remote.useResolvedPath(to, { relative });
      return (
        <remote.Link to={to} relative={relative} data-hook-href={href} data-path={resolved.pathname}>
          Open
        </remote.Link>
      );
    }
    const rendered = render(
      <host.MemoryRouter basename="/console" initialEntries={['/console/insights/inventory/systems/fleet/east/']}>
        <host.Routes>
          <host.Route path="insights" element={<host.Outlet />}>
            <host.Route element={<host.Outlet />}>
              <host.Route
                path="inventory/systems/*"
                element={
                  <>
                    {targets.map((target, index) => (
                      <Destination key={index} {...target} />
                    ))}
                  </>
                }
              />
            </host.Route>
          </host.Route>
        </host.Routes>
      </host.MemoryRouter>
    );
    const actual = rendered.getAllByRole('link', { name: 'Open' }).map((a) => ['href', 'data-hook-href', 'data-path'].map((name) => a.getAttribute(name)));
    rendered.unmount();
    return actual;
  }
  const v7Host = v7 as unknown as Router;
  expect(sample(v7Host, createLegacySharedRouter(v7Host, noPreload))).toEqual(sample(v6, v6));
});
