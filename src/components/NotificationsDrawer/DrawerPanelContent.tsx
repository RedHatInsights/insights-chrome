import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';

import { NotificationDrawer } from '@patternfly/react-core/dist/dynamic/components/NotificationDrawer';
import { EmptyState, EmptyStateBody } from '@patternfly/react-core/dist/dynamic/components/EmptyState';
import Spinner from '@redhat-cloud-services/frontend-components/Spinner';
import classNames from 'classnames';

import { ScalprumComponent, useRemoteHook } from '@scalprum/react-core';
import { useAtomValue, useSetAtom } from 'jotai';
import { drawerPanelContentAtom } from '../../state/atoms/drawerPanelContentAtom';
import { notificationDrawerExpandedAtom } from '../../state/atoms/notificationDrawerAtom';
import { useFlag } from '@unleash/proxy-client-react';
import { ITLess } from '../../utils/common';

import './DrawerPanelContent.scss';

/**
 * Error fallback for drawer content. Prevents a failed remote module from
 * crashing the entire Chrome UI — only the drawer shows the error.
 */
const DrawerErrorFallback = () => {
  const intl = useIntl();
  return (
    <EmptyState headingLevel="h4" titleText={intl.formatMessage(messages.drawerContentLoadErrorTitle)} data-testid="drawer-error-fallback">
      <EmptyStateBody>{intl.formatMessage(messages.drawerContentLoadErrorBody)}</EmptyStateBody>
    </EmptyState>
  );
};

type DrawerErrorBoundaryState = {
  hasError: boolean;
};

/**
 * Error boundary scoped to the drawer panel. Catches runtime errors from
 * remote modules so they don't propagate to the global Chrome error boundary.
 */
class DrawerErrorBoundary extends React.Component<{ children: React.ReactNode }, DrawerErrorBoundaryState> {
  state: DrawerErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Drawer panel content error:', error);
  }

  render() {
    if (this.state.hasError) {
      return <DrawerErrorFallback />;
    }
    return this.props.children;
  }
}

export type DrawerPanelProps = {
  panelRef: React.Ref<unknown>;
  toggleDrawer: () => void;
};

const StandaloneObserver = ({ onChange }: { onChange: (standalone: boolean) => void }) => {
  const { hookResult: origin } = useRemoteHook<'panel' | 'standalone' | null>({
    scope: 'virtualAssistant',
    module: './state/globalState',
    importName: 'useFullscreenOrigin',
  });
  useEffect(() => {
    onChange(origin === 'standalone');
    return () => onChange(false);
  }, [origin, onChange]);
  return null;
};

const StandaloneAwareHelpPanel = ({ children, enabled }: { children: React.ReactNode; enabled: boolean }) => {
  const [standalone, setStandalone] = useState(false);
  return (
    <div className={classNames('learningResources', { 'learningResources--standalone': enabled && standalone })}>
      {enabled && <StandaloneObserver onChange={setStandalone} />}
      {children}
    </div>
  );
};

const DrawerPanelBase = (props: DrawerPanelProps) => {
  const drawerContent = useAtomValue(drawerPanelContentAtom);
  const isExpanded = useAtomValue(notificationDrawerExpandedAtom);
  const setIsExpanded = useSetAtom(notificationDrawerExpandedAtom);
  const isVAEnabled = useFlag('platform.va.environment.enabled');
  const isChatbotTabEnabled = useFlag('platform.chrome.help-panel_chatbot');

  // Safety net: if drawer is expanded but no content is set (e.g. after page
  // reload resets atoms), close the drawer to prevent a stuck empty state.
  useEffect(() => {
    if (!drawerContent && isExpanded) {
      setIsExpanded(false);
    }
  }, [drawerContent, isExpanded, setIsExpanded]);

  if (!drawerContent) {
    return null;
  }

  const isNotification = drawerContent.scope === 'notifications';
  const remoteContent = (
    <DrawerErrorBoundary key={`${drawerContent.scope}:${drawerContent.module}`}>
      <ScalprumComponent {...drawerContent} {...props} fallback={<Spinner centered />} ErrorComponent={<DrawerErrorFallback />} />
    </DrawerErrorBoundary>
  );
  // Only wrap notification content in NotificationDrawer — other drawer modules
  // (e.g. scheduler) have different layout needs and should not inherit
  // notification-specific PF styles (padding, max-width).
  if (isNotification) {
    return (
      <NotificationDrawer className={classNames('pf-v5-c-notification-drawer', drawerContent.scope)} ref={props.panelRef}>
        {remoteContent}
      </NotificationDrawer>
    );
  }

  if (drawerContent.scope === 'learningResources') {
    return (
      <div className={drawerContent.scope} ref={props.panelRef as React.Ref<HTMLDivElement>}>
        <StandaloneAwareHelpPanel enabled={isVAEnabled && isChatbotTabEnabled && !ITLess()}>{remoteContent}</StandaloneAwareHelpPanel>
      </div>
    );
  }

  return (
    <div className={drawerContent.scope} ref={props.panelRef as React.Ref<HTMLDivElement>}>
      {remoteContent}
    </div>
  );
};

const DrawerPanel = React.forwardRef<unknown, Omit<DrawerPanelProps, 'panelRef'>>((props, innerRef) => {
  return <DrawerPanelBase panelRef={innerRef} {...props} />;
});
DrawerPanel.displayName = 'DrawerPanel';

export default DrawerPanel;
