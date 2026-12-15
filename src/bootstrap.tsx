import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { useIntl } from 'react-intl';
import messages from './locales/Messages';
import { Provider as JotaiProvider } from 'jotai';
// Side-effect only: webpack will not put a shared module in scope unless this
// compilation imports it. RootApp no longer imports @patternfly/quickstarts, but
// FEC remotes (Help Panel, QuickstartsRuntime) still consume it with import:false.
import '@patternfly/quickstarts';
import RootApp from './components/RootApp';
import { trustarcScriptSetup } from './utils/common';
import OIDCProvider from './auth/OIDCConnector/OIDCProvider';
import ErrorBoundary from './components/ErrorComponents/ErrorBoundary';
import chromeStore from './state/chromeStore';
import AppPlaceholder from './components/AppPlaceholder';
import GlobalLoadingOverlay from './components/LoadingIndicators/GlobalLoadingOverlay';
import useSessionConfig from './hooks/useSessionConfig';
import GatewayErrorComponent from './components/ErrorComponents/GatewayErrorComponent';
import ConfigCacheDegradedStateBridge from './components/ConfigCacheDegradedStateBridge/ConfigCacheDegradedStateBridge';
import ChromeIntlProvider from './components/ChromeIntlProvider/ChromeIntlProvider';

const AuthProvider = OIDCProvider;

const useInitializeAnalytics = () => {
  useEffect(() => {
    // setup trust arc
    trustarcScriptSetup();
  }, []);
};

const App = () => {
  const intl = useIntl();
  const { gatewayError, configLoaded } = useSessionConfig();

  useInitializeAnalytics();

  if (!configLoaded) {
    return gatewayError ? (
      <GatewayErrorComponent error={gatewayError} serviceName={intl.formatMessage(messages.hybridCloudConsoleServiceName)} />
    ) : (
      <AppPlaceholder />
    );
  }

  return <RootApp />;
};

const entry = document.getElementById('chrome-entry');
if (entry) {
  const reactRoot = createRoot(entry);
  reactRoot.render(
    <JotaiProvider store={chromeStore}>
      <ConfigCacheDegradedStateBridge />
      <ChromeIntlProvider>
        <ErrorBoundary>
          <GlobalLoadingOverlay />
          <AuthProvider>
            <App />
          </AuthProvider>
        </ErrorBoundary>
      </ChromeIntlProvider>
    </JotaiProvider>
  );
}
