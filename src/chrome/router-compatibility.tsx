import { type ComponentType, forwardRef, useCallback, useContext, useMemo } from 'react';
import { UNSAFE_getResolveToMatches, parsePath, resolveTo } from '@remix-run/router';
import type { LinkProps, NavLinkProps, NavigateOptions, NavigateProps, RelativeRoutingType, To } from 'react-router-dom';

type Router = typeof import('react-router-dom');
export type SharedRouter = Omit<Router, 'Navigate'> & { Navigate: ComponentType<NavigateProps> };

export const hacApps = ['/application-pipeline', '/stonesoup', '/app-studio'];
const absoluteUrl = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

function prefixHacPath(to: To): To {
  if (typeof window === 'undefined' || !/\/hac(?:\/|$)/.test(window.location.pathname)) {
    return to;
  }
  const pathname = typeof to === 'string' ? parsePath(to).pathname : to.pathname;
  if (!pathname || !hacApps.some((app) => pathname.startsWith(app))) {
    return to;
  }
  return typeof to === 'string' ? `/hac${to}` : { ...to, pathname: `/hac${pathname}` };
}

/** Wrap declarative navigation without replacing the host's Router or history. */
export function createLegacySharedRouter(router: Router, preload: (to: To) => void): SharedRouter {
  function useLegacyDestination() {
    const { matches } = useContext(router.UNSAFE_RouteContext);
    const { pathname } = router.useLocation();
    // Keep React Router's v6 path math isolated here. In particular, the final
    // splat match contributes its base, not the portion matched by `*`.
    const paths = useMemo(() => ({ legacy: UNSAFE_getResolveToMatches(matches, false), native: UNSAFE_getResolveToMatches(matches, true) }), [matches]);
    return useCallback(
      (target: To, relative?: RelativeRoutingType): To => {
        const to = prefixHacPath(target);
        if (paths.legacy.at(-1) === paths.native.at(-1) || (typeof to === 'string' && absoluteUrl.test(to))) {
          return to;
        }
        const suppliedPath = typeof to === 'string' ? parsePath(to).pathname : to.pathname;
        if (suppliedPath?.startsWith('/')) {
          return to;
        }
        const legacy = resolveTo(to, paths.legacy, pathname, relative === 'path');
        const native = resolveTo(to, paths.native, pathname, relative === 'path');
        return legacy.pathname === native.pathname ? to : legacy;
      },
      [pathname, paths]
    );
  }

  function useLinkProps<T extends LinkProps | NavLinkProps>(props: T) {
    const destination = useLegacyDestination();
    const to = destination(props.to, props.relative);
    return {
      ...props,
      to,
      onMouseEnter: (event: React.MouseEvent<HTMLAnchorElement>) => {
        props.onMouseEnter?.(event);
        setTimeout(() => preload(props.to), 250);
      },
    };
  }

  const Link = forwardRef<HTMLAnchorElement, LinkProps>((props, ref) => <router.Link {...useLinkProps(props)} ref={ref} />);
  Link.displayName = 'ChromeSharedLink';
  const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>((props, ref) => <router.NavLink {...useLinkProps(props)} ref={ref} />);
  NavLink.displayName = 'ChromeSharedNavLink';

  function Navigate(props: NavigateProps) {
    const destination = useLegacyDestination();
    return <router.Navigate {...props} to={destination(props.to, props.relative)} />;
  }

  function useNavigate() {
    const navigate = router.useNavigate();
    const destination = useLegacyDestination();
    return useCallback(
      (to: To | number, options?: NavigateOptions) => (typeof to === 'number' ? navigate(to) : navigate(destination(to, options?.relative), options)),
      [navigate, destination]
    );
  }

  function useHref(to: To, options?: Parameters<Router['useHref']>[1]) {
    const destination = useLegacyDestination();
    return router.useHref(destination(to, options?.relative), options);
  }

  function useResolvedPath(to: To, options?: Parameters<Router['useResolvedPath']>[1]) {
    const destination = useLegacyDestination();
    return router.useResolvedPath(destination(to, options?.relative), options);
  }

  function useLinkClickHandler<E extends Element = HTMLAnchorElement>(to: To, options?: Parameters<Router['useLinkClickHandler']>[1]) {
    const destination = useLegacyDestination();
    return router.useLinkClickHandler<E>(destination(to, options?.relative), options);
  }

  return { ...router, Link, NavLink, Navigate, useNavigate, useHref, useResolvedPath, useLinkClickHandler };
}
