import React, { useEffect, useState } from 'react';
import { MessageDescriptor, useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import { Nav, NavItem, NavList } from '@patternfly/react-core/dist/dynamic/components/Nav';
import { Skeleton } from '@patternfly/react-core/dist/dynamic/components/Skeleton';
import { useLocation } from 'react-router-dom';
import ChromeLink, { LinkWrapperProps } from '../ChromeLink/ChromeLink';
import { LIGHTWELL_PATH } from '../../utils/common';
import { isNavItemVisible } from '../../utils/isNavItemVisible';
import { NavItemPermission } from '../../@types/types';
import './LightwellNavigation.scss';

const CONTENT_SOURCES_FEATURES_URL = '/api/content-sources/v1.0/features/';

interface LightwellNavItemConfig {
  label: MessageDescriptor;
  telemetryId: string;
  path: string;
  permissions?: NavItemPermission<'apiRequest'>[];
  /**
   * When true, the item is visible if ANY of its permissions pass (OR).
   * Otherwise all permissions must pass (AND, the default).
   */
  requireAny?: boolean;
}

/**
 * Create an apiRequest permission entry for the content-sources features API.
 * The accessor path extracts the `accessible` boolean from the response.
 */
const featuresPermission = (accessor: string): NavItemPermission<'apiRequest'>[] => [
  { method: 'apiRequest', args: [{ url: CONTENT_SOURCES_FEATURES_URL, accessor }] },
];

/**
 * Each item gated behind the content-sources features API.
 *
 * | Nav Item       | Feature Key     | Accessor                     |
 * |----------------|-----------------|------------------------------|
 * | Repositories   | lightwell       | lightwell.accessible         |
 * | Lens           | lightwelllens   | lightwelllens.accessible     |
 * | Beacon         | lightwellbeacon | lightwellbeacon.accessible   |
 * | Submissions    | lightwellclearinghouse / lightwellclearinghouseread (OR) |
 */
const NAV_ITEMS: LightwellNavItemConfig[] = [
  { label: messages.lightwellRepositories, telemetryId: 'Repositories', path: LIGHTWELL_PATH, permissions: featuresPermission('lightwell.accessible') },
  { label: messages.lightwellLens, telemetryId: 'Lens', path: `${LIGHTWELL_PATH}/lens`, permissions: featuresPermission('lightwelllens.accessible') },
  { label: messages.lightwellBeacon, telemetryId: 'Beacon', path: `${LIGHTWELL_PATH}/beacon`, permissions: featuresPermission('lightwellbeacon.accessible') },
  {
    label: messages.lightwellSubmissions,
    telemetryId: 'Submissions',
    path: `${LIGHTWELL_PATH}/submissions`,
    permissions: [...featuresPermission('lightwellclearinghouse.accessible'), ...featuresPermission('lightwellclearinghouseread.accessible')],
    requireAny: true,
  },
];

/**
 * Determine which Lightwell nav item is active based on pathname.
 * Checks specific sub-routes first; falls back to Repositories (root).
 */
const getActiveLightwellNav = (pathname: string): string => {
  if (pathname === `${LIGHTWELL_PATH}/lens` || pathname.startsWith(`${LIGHTWELL_PATH}/lens/`)) return `${LIGHTWELL_PATH}/lens`;
  if (pathname === `${LIGHTWELL_PATH}/beacon` || pathname.startsWith(`${LIGHTWELL_PATH}/beacon/`)) return `${LIGHTWELL_PATH}/beacon`;
  if (pathname === `${LIGHTWELL_PATH}/submissions` || pathname.startsWith(`${LIGHTWELL_PATH}/submissions/`)) return `${LIGHTWELL_PATH}/submissions`;
  return LIGHTWELL_PATH;
};

/**
 * Lightwell-specific horizontal navigation. Items are gated behind the
 * content-sources features API (`/api/content-sources/v1.0/features/`)
 * using the built-in `apiRequest` visibility function with an `accessor` to
 * extract the `accessible` boolean.
 */
const LightwellNavigation = (): React.JSX.Element | null => {
  const intl = useIntl();
  const { pathname } = useLocation();
  const [visibleItems, setVisibleItems] = useState<LightwellNavItemConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const evaluatePermissions = async () => {
      const results = await Promise.all(
        NAV_ITEMS.map(async (item) => {
          if (!item.permissions) {
            return { item, visible: true };
          }
          try {
            const context = { source: 'lightwell' as const, itemId: item.telemetryId };
            // For OR checks require an explicit `true`, otherwise a missing accessor
            // (undefined) would count as visible and bypass the other denied permission.
            const visible = item.requireAny
              ? (await Promise.all(item.permissions.map((permission) => isNavItemVisible(permission, { ...context, requireExplicitTrue: true })))).some(Boolean)
              : await isNavItemVisible(item.permissions, context);
            return { item, visible };
          } catch {
            return { item, visible: false };
          }
        })
      );

      if (!cancelled) {
        setVisibleItems(results.filter(({ visible }) => visible).map(({ item }) => item));
        setIsLoading(false);
      }
    };

    evaluatePermissions();

    return () => {
      cancelled = true;
    };
  }, []);

  // Reserve the subnav's height while permissions resolve so the page below
  // doesn't jump when the tabs appear.
  if (isLoading) {
    return (
      <div className="chr-c-lightwell-nav-loading" role="status" aria-label={intl.formatMessage(messages.lightwellNavigationLabel)}>
        <Skeleton width="110px" height="16px" />
        <Skeleton width="62px" height="16px" />
        <Skeleton width="72px" height="16px" />
        <Skeleton width="96px" height="16px" />
      </div>
    );
  }

  // No tabs needed, but keep the reserved band so the page below stays put.
  if (visibleItems.length <= 1) {
    return <div className="chr-c-lightwell-nav-spacer" aria-hidden="true" />;
  }

  const activeNav = getActiveLightwellNav(pathname);

  return (
    <Nav variant="horizontal-subnav" aria-label={intl.formatMessage(messages.lightwellNavigationLabel)}>
      <NavList>
        {visibleItems.map(({ label, path }) => (
          <NavItem key={path} isActive={activeNav === path} to={path} component={(props: LinkWrapperProps) => <ChromeLink {...props} href={path} />}>
            {intl.formatMessage(label)}
          </NavItem>
        ))}
      </NavList>
    </Nav>
  );
};

export default LightwellNavigation;
