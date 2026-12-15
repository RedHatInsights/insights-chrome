import { ScalprumComponent } from '@scalprum/react-core';
import React, { memo, useEffect, useState } from 'react';
import { useModuleReady } from '../LoadingIndicators/useModuleReady';
import { activeModuleRouteAtom } from '../../state/atoms/moduleLoadingAtom';
import ErrorComponent from '../ErrorComponents/DefaultErrorComponent';
import classNames from 'classnames';
import GatewayErrorComponent from '../ErrorComponents/GatewayErrorComponent';
import { useAtomValue, useSetAtom } from 'jotai';
import { activeModuleAtom } from '../../state/atoms/activeModuleAtom';
import { delegatedHelpTopicsAPI } from '../../state/atoms/delegatedChromeQuickstarts';
import { gatewayErrorAtom } from '../../state/atoms/gatewayErrorAtom';
import { isPreviewAtom } from '../../state/atoms/releaseAtom';
import { NavItemPermission } from '../../@types/types';
import { evaluateVisibility } from '../../utils/isNavItemVisible';
import NotFoundRoute from '../NotFoundRoute';
import { globalFilterHiddenAtom } from '../../state/atoms/globalFilterAtom';
import { loadBreadcrumbStore } from '../../chrome/breadcrumbStoreBridge';

export type ChromeRouteProps = {
  scope: string;
  module: string;
  path: string;
  exact?: boolean;
  scopeClass?: string;
  props?: any;
  permissions?: NavItemPermission[];
};

// eslint-disable-next-line react/display-name
const ChromeRoute = memo(
  ({ scope, module, scopeClass, path, props, permissions }: ChromeRouteProps) => {
    const isPreview = useAtomValue(isPreviewAtom);
    const setGlobalFilterHidden = useSetAtom(globalFilterHiddenAtom);
    const gatewayError = useAtomValue(gatewayErrorAtom);
    const [isHidden, setIsHidden] = useState<boolean | null>(null);
    const currentActiveModule = useAtomValue(activeModuleAtom);
    const setActiveModule = useSetAtom(activeModuleAtom);
    const setActiveModuleRoute = useSetAtom(activeModuleRouteAtom);
    const permissionsResolved = !Array.isArray(permissions) || isHidden !== null;

    useModuleReady(scope, module, permissionsResolved);

    useEffect(() => {
      setActiveModuleRoute(scope);
      return () => setActiveModuleRoute(null);
    }, [scope, setActiveModuleRoute]);

    async function checkPermissions(permissions: NavItemPermission[]) {
      try {
        const withResult = await Promise.all(
          permissions.map((permission) => evaluateVisibility({ permissions: permission }, { source: 'route', itemId: scope }))
        );
        setIsHidden(withResult.some((result) => result.isHidden));
      } catch (error) {
        console.error('Error while checking route permissions', error);
        // if there is an error, hide the route
        // better missing page than runtime error that brings down entire chrome
        setIsHidden(true);
      }
    }

    useEffect(() => {
      if (Array.isArray(permissions)) {
        checkPermissions(permissions);
      }
    }, [permissions]);

    useEffect(() => {
      // Only trigger update on first application render or when navigating to a different app
      // This prevents unnecessary updates while still allowing navigation between apps
      if (currentActiveModule !== scope) {
        setActiveModule(scope);
        // Clear app breadcrumbs and set the app mount pathname when switching apps.
        // The breadcrumb store lives in the `chrome` federated remote (single factory),
        // so reach it through the bridge. Fire-and-forget: breadcrumbs are non-critical UI.
        // Set app mount pathname from route path (e.g., '/settings', '/insights/advisor'),
        // removing a trailing /* if present.
        const mountPath = path.replace(/\/\*$/, '');
        loadBreadcrumbStore()
          .then((store) => {
            store.updateState('CLEAR');
            store.updateState('SET_APP_MOUNT_PATHNAME', mountPath);
          })
          .catch((error) => {
            // Non-critical UI. Breadcrumbs.tsx already falls back to chrome-native
            // crumbs when this store is missing; keep the tenant module up.
            console.error('Failed to load federated breadcrumb store; skipping CLEAR and SET_APP_MOUNT_PATHNAME', {
              scope,
              mountPath,
              error,
            });
          });
      }
      // Close any open help topic on every app mount, including a return to the same app (for example
      // from All services), where activeModule does not change. Goes through the Chrome delegate:
      // this route renders outside the runtime's HelpTopicContext.
      delegatedHelpTopicsAPI.closeHelpTopic();

      // reset visibility function
      setIsHidden(null);
      return () => {
        /**
         * Reset global filter when switching application
         */
        setGlobalFilterHidden(false);
      };
    }, [scope]);

    if (gatewayError) {
      return <GatewayErrorComponent error={gatewayError} />;
    }

    if (isHidden === null && Array.isArray(permissions)) {
      return null;
    }

    if (isHidden) {
      // do not spill the beans about hidden routes
      return <NotFoundRoute />;
    }

    return (
      <div className={classNames(scopeClass, scope)}>
        <ScalprumComponent
          // TODO: fix in scalprum. The async loader is no triggered when module/scope changes. We had to abuse the key
          key={`${path}-${isPreview}`}
          ErrorComponent={<ErrorComponent />}
          fallback={null}
          scope={scope}
          module={module}
          appId={scope}
          {...props}
        />
      </div>
    );
  },
  // prevent unnecessary re-render that can trigger initialization phase of a module
  (prevProps, nextProps) =>
    prevProps.scope === nextProps.scope &&
    prevProps.module === nextProps.module &&
    prevProps.scopeClass === nextProps.scopeClass &&
    prevProps.path === nextProps.path
);

export default ChromeRoute;
