import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { ScalprumComponent } from '@scalprum/react-core';
import { Masthead } from '@patternfly/react-core/dist/dynamic/components/Masthead';
import { Page } from 'pf-6-next/dist/dynamic/components/Page';
import { ToolbarGroup } from '@patternfly/react-core/dist/dynamic/components/Toolbar';
import { useAtom, useSetAtom } from 'jotai';
import { useFlag } from '@unleash/proxy-client-react';
import { Header } from '../components/Header/Header';
import RedirectBanner from '../components/Stratosphere/RedirectBanner';
import { useModuleReady } from '../components/LoadingIndicators/useModuleReady';
import { activeModuleRouteAtom } from '../state/atoms/moduleLoadingAtom';
import ErrorComponent from '../components/ErrorComponents/DefaultErrorComponent';
import { activeModuleAtom } from '../state/atoms/activeModuleAtom';
import { notificationDrawerExpandedAtom } from '../state/atoms/notificationDrawerAtom';
import { layoutBannerHiddenAtom, layoutLightwellHeaderAtom } from '../state/atoms/releaseAtom';
import DrawerPanel from '../components/NotificationsDrawer/DrawerPanelContent';
import useLightwellRouteSetup from '../hooks/useLightwellRouteSetup';
import Breadcrumbs from '../components/Breadcrumbs/Breadcrumbs';
import LightwellNavigation from '../components/Navigation/LightwellNavigation';
import './Lightwell.scss';

const LIGHTWELL_EXPERIENCE_REMOTE = {
  scope: 'lightwellExperience',
  module: './RootApp',
  appId: 'lightwellExperience',
} as const;

export type LightwellProps = {
  Footer?: React.ReactNode;
};

// TODO: Temporary layout for content-sources-frontend authed experience (RHCLOUD-48921). Revisit for a longer-term approach.
const Lightwell = ({ Footer }: LightwellProps) => {
  useLightwellRouteSetup();
  const drawerPanelRef = useRef<HTMLDivElement>(null);
  const [isNotificationsDrawerExpanded, setIsNotificationsDrawerExpanded] = useAtom(notificationDrawerExpandedAtom);
  const setLayoutBannerHidden = useSetAtom(layoutBannerHiddenAtom);
  const setLayoutLightwellHeader = useSetAtom(layoutLightwellHeaderAtom);
  const setActiveModule = useSetAtom(activeModuleAtom);
  const setActiveModuleRoute = useSetAtom(activeModuleRouteAtom);

  useModuleReady(LIGHTWELL_EXPERIENCE_REMOTE.scope, LIGHTWELL_EXPERIENCE_REMOTE.module);

  useLayoutEffect(() => {
    setLayoutBannerHidden(true);
    setLayoutLightwellHeader(true);
    return () => {
      setLayoutBannerHidden(false);
      setLayoutLightwellHeader(false);
    };
  }, [setLayoutBannerHidden, setLayoutLightwellHeader]);

  useEffect(() => {
    setActiveModule(LIGHTWELL_EXPERIENCE_REMOTE.scope);
    setActiveModuleRoute(LIGHTWELL_EXPERIENCE_REMOTE.scope);
    return () => {
      setActiveModule(undefined);
      setActiveModuleRoute(null);
    };
  }, [setActiveModule, setActiveModuleRoute]);

  const isNotificationsEnabled = useFlag('platform.chrome.notifications-drawer');
  const isHelpPanelEnabled = useFlag('platform.chrome.help-panel');
  const isDrawerEnabled = isNotificationsEnabled || isHelpPanelEnabled;

  const focusDrawer = () => {
    if (drawerPanelRef.current === null) {
      return;
    }
    const tabbableElement = drawerPanelRef.current?.querySelector('[aria-label="Close"], a, button') as HTMLAnchorElement | HTMLButtonElement;
    if (tabbableElement) {
      tabbableElement.focus();
    }
  };

  const toggleDrawer = () => {
    setIsNotificationsDrawerExpanded((prev) => !prev);
  };

  useEffect(() => {
    if (isNotificationsDrawerExpanded && drawerPanelRef.current !== null) {
      focusDrawer();
    }
  }, [isNotificationsDrawerExpanded]);

  return (
    <div id="chrome-app-render-root" className="chr-m-footer-after-page">
      <Page
        data-testid="lightwell-page"
        className="chr-c-page--lightwell"
        isPlain
        sidebar={null}
        onPageResize={null}
        masthead={
          <Masthead className="chr-c-masthead" display={{ default: 'inline' }}>
            <Header
              breadcrumbsProps={{ hideNav: true }}
              toolbarConfig={{
                hideNotifications: true,
                hideHelp: true,
                settingsGroups: {
                  showColorScheme: true,
                },
                userMenu: {
                  showLogout: true,
                },
              }}
            />
          </Masthead>
        }
        {...(isDrawerEnabled && {
          onNotificationDrawerExpand: focusDrawer,
          notificationDrawer: <DrawerPanel ref={drawerPanelRef} toggleDrawer={toggleDrawer} />,
          isNotificationDrawerExpanded: isNotificationsDrawerExpanded,
        })}
      >
        <div className="chr-c-page-loading-region">
          <div className="chr-c-page-subnav">
            <LightwellNavigation />
          </div>
          <ToolbarGroup className="chr-c-breadcrumbs__group">
            <Breadcrumbs />
          </ToolbarGroup>
          <RedirectBanner />
          <ScalprumComponent
            scope={LIGHTWELL_EXPERIENCE_REMOTE.scope}
            module={LIGHTWELL_EXPERIENCE_REMOTE.module}
            appId={LIGHTWELL_EXPERIENCE_REMOTE.appId}
            ErrorComponent={<ErrorComponent />}
            fallback={null}
          />
        </div>
      </Page>
      {Footer}
    </div>
  );
};

export default Lightwell;
