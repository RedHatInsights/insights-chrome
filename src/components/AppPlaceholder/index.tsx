import { Masthead, MastheadBrand, MastheadContent, MastheadLogo, MastheadMain } from '@patternfly/react-core/dist/dynamic/components/Masthead';
import { Toolbar, ToolbarContent, ToolbarGroup, ToolbarItem } from '@patternfly/react-core/dist/dynamic/components/Toolbar';
import { Page, PageSidebar, PageSidebarBody } from '@patternfly/react-core/dist/dynamic/components/Page';
import { Skeleton } from '@patternfly/react-core/dist/dynamic/components/Skeleton';

import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import ChromeLink from '../ChromeLink';
import ChromeFooter from '../Footer/Footer';
import Logo from '../Header/Logo';
import NavLoader from '../Navigation/Loader';
import { getUrl } from '../../hooks/useBundle';
import { getAppConfig } from '../../app-config';
import { LIGHTWELL_BUNDLE_ID } from '../../utils/common';

// Component that is displayed as a placeholder before auth init is finished
const AppPlaceholder = () => {
  const bundle = getUrl('bundle');
  const appConfig = getAppConfig(bundle);
  const hideNavLoader = [undefined, '', 'landing', 'allservices', 'favoritedservices', 'learning-resources', LIGHTWELL_BUNDLE_ID].includes(bundle);
  const hideFooter = bundle === LIGHTWELL_BUNDLE_ID;
  const pageClassName = ['chr-c-page', appConfig?.page?.className].filter(Boolean).join(' ');

  return (
    <MemoryRouter>
      <Page
        className={pageClassName}
        isPlain={appConfig?.page?.isPlain ?? false}
        masthead={
          <Masthead className="chr-c-masthead">
            <MastheadMain>
              <MastheadBrand data-codemods>
                <Skeleton shape="square" width="36px" height="36px" />
                <MastheadLogo
                  data-codemods
                  className="chr-c-masthead__logo pf-v6-u-pr-0 pf-v6-u-pl-sm"
                  component={(props) => <ChromeLink {...props} appId="landing" href="/" />}
                >
                  <Logo />
                </MastheadLogo>
                <Skeleton className="chr-c-masthead__lightwell-title pf-v6-u-mt-xs" width="120px" height="24px" />
              </MastheadBrand>
            </MastheadMain>
            <MastheadContent className="pf-v6-u-mx-0">
              <Toolbar isFullHeight>
                <ToolbarContent>
                  <ToolbarGroup align={{ default: 'alignEnd' }} alignItems="center">
                    <ToolbarItem className="pf-v6-u-mr-0">
                      <Skeleton shape="square" width="36px" height="36px" />
                    </ToolbarItem>
                    <ToolbarItem className="pf-v6-u-mr-0">
                      <Skeleton width="180px" height="36px" />
                    </ToolbarItem>
                  </ToolbarGroup>
                </ToolbarContent>
              </Toolbar>
            </MastheadContent>
          </Masthead>
        }
        sidebar={
          hideNavLoader ? undefined : (
            <PageSidebar>
              <PageSidebarBody>
                <NavLoader />
              </PageSidebarBody>
            </PageSidebar>
          )
        }
      >
        <div className="chr-render">{!hideFooter && <ChromeFooter />}</div>
      </Page>
    </MemoryRouter>
  );
};

export default AppPlaceholder;
