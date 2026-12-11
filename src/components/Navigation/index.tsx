import React, { Fragment, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import { Nav, NavList } from '@patternfly/react-core/dist/dynamic/components/Nav';
import { PageContextConsumer } from '@patternfly/react-core/dist/dynamic/components/Page';
import { useAtomValue } from 'jotai';

import NavContext from './navContext';
import componentMapper from './componentMapper';
import ChromeNavItemFactory from './ChromeNavItemFactory';
import BetaInfoModal from '../../components/BetaInfoModal';

import NavLoader from './Loader';
import ChromeNavItem from './ChromeNavItem';
import type { Navigation as NavigationSchema } from '../../@types/types';
import { useFlag } from '@unleash/proxy-client-react';
import { getUrl } from '../../hooks/useBundle';
import { isPreviewAtom } from '../../state/atoms/releaseAtom';
import { isExperimentalQuickstartsEnabled } from '../../utils/isExperimentalQuickstartsEnabled';

export type NavigationProps = { loaded: boolean; schema: NavigationSchema };

const Navigation: React.FC<NavigationProps> = ({ loaded, schema }) => {
  const intl = useIntl();
  const isPreview = useAtomValue(isPreviewAtom);
  const [showBetaModal, setShowBetaModal] = useState(false);
  const deferedOnClickArgs = useRef<[React.MouseEvent<HTMLAnchorElement, MouseEvent> | undefined, string | undefined, string | undefined]>([
    undefined,
    undefined,
    undefined,
  ]);
  const showBundleCatalog = isExperimentalQuickstartsEnabled();
  const breadcrumbsDisabled = !useFlag('platform.chrome.bredcrumbs.enabled');

  const onLinkClick = (origEvent: React.MouseEvent<HTMLAnchorElement, MouseEvent>, href: string) => {
    if (!showBetaModal && !isPreview) {
      origEvent.preventDefault();
      deferedOnClickArgs.current = [origEvent, href, origEvent?.currentTarget?.text];
      setShowBetaModal(true);
      return false;
    }

    return true;
  };

  if (!loaded) {
    return <NavLoader />;
  }

  return (
    <Fragment>
      {breadcrumbsDisabled && <div className="chr-c-app-title">{schema?.title}</div>}
      <Nav aria-label={intl.formatMessage(messages.insightsGlobalNavigation)} data-ouia-safe="true" ouiaId="SideNavigation">
        <NavList>
          <PageContextConsumer>
            {({ isSidebarOpen }) => (
              <NavContext.Provider
                value={{
                  componentMapper,
                  onLinkClick,
                  inPageLayout: true,
                  isNavOpen: isSidebarOpen,
                }}
              >
                {schema.navItems.map((item, index) => (
                  <ChromeNavItemFactory key={index} {...item} />
                ))}
                {showBundleCatalog ? (
                  <ChromeNavItem
                    title={intl.formatMessage(messages.quickstartsNavigationTitle)}
                    ouiaId="Quickstarts"
                    ignoreCase
                    href={`/${getUrl('bundle')}/quickstarts`}
                    appId="dynamic"
                  />
                ) : (
                  <Fragment />
                )}
              </NavContext.Provider>
            )}
          </PageContextConsumer>
        </NavList>
      </Nav>
      <BetaInfoModal
        isOpen={showBetaModal}
        onClick={(event) => {
          if (!isPreview) {
            const [origEvent, href] = deferedOnClickArgs.current;
            const isMetaKey = event.ctrlKey || event.metaKey || origEvent?.ctrlKey || origEvent?.metaKey;
            const url = `${document.baseURI}beta${href}`;
            if (isMetaKey) {
              window.open(url);
            } else {
              window.location.href = url;
            }
          }
        }}
        onCancel={() => setShowBetaModal(false)}
        menuItemClicked={deferedOnClickArgs.current[2]}
      />
    </Fragment>
  );
};

export default Navigation;
