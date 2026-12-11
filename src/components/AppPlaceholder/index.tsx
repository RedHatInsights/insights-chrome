import { Masthead, MastheadBrand, MastheadLogo, MastheadMain } from '@patternfly/react-core/dist/dynamic/components/Masthead';
import { Page, PageSidebar, PageSidebarBody } from '@patternfly/react-core/dist/dynamic/components/Page';

import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import ChromeLink from '../ChromeLink';
import ChromeFooter from '../Footer/Footer';
import Logo from '../Header/Logo';
import NavLoader from '../Navigation/Loader';
import { getUrl } from '../../hooks/useBundle';
import { getAppConfig } from '../../app-config';
import { LIGHTWELL_BUNDLE_ID } from '../../utils/common';
import { getShellLoadingFallback } from '../../utils/app-loading-fallbacks';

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
            <MastheadMain className="pf-v6-u-pl-lg">
              <MastheadBrand data-codemods>
                <MastheadLogo data-codemods component={(props) => <ChromeLink {...props} appId="landing" href="/" />}>
                  <Logo />
                </MastheadLogo>
              </MastheadBrand>
            </MastheadMain>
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
        <div className="chr-render">
          {getShellLoadingFallback(bundle)}
          {!hideFooter && <ChromeFooter />}
        </div>
      </Page>
    </MemoryRouter>
  );
};

export default AppPlaceholder;
