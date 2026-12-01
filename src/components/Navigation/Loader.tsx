import React, { Fragment } from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import { Skeleton, SkeletonSize } from '@redhat-cloud-services/frontend-components/Skeleton';
import { Nav, NavItem, NavList } from '@patternfly/react-core/dist/dynamic/components/Nav';

const NavLoader = () => {
  const intl = useIntl();
  return (
    <Fragment>
      <section className="chr-c-app-switcher--loading">
        <Skeleton isDark={Array.from(document?.documentElement?.classList).includes('pf-v6-theme-dark')} size={SkeletonSize.lg} />
      </section>
      <Nav aria-label={intl.formatMessage(messages.insightsGlobalNavigation)} data-ouia-safe="false" ouiaId="SideNavigation">
        <NavList>
          {[...new Array(4)].map((_i, key) => (
            <NavItem key={key} preventDefault>
              <a href="#" aria-label={intl.formatMessage(messages.navigationLoading)} aria-busy="true" tabIndex={-1}>
                <Skeleton isDark={Array.from(document?.documentElement?.classList).includes('pf-v6-theme-dark')} size={SkeletonSize.lg} />
              </a>
            </NavItem>
          ))}
        </NavList>
      </Nav>
    </Fragment>
  );
};

export default NavLoader;
