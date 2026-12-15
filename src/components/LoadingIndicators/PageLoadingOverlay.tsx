import { useIntl } from 'react-intl';
import { Spinner } from '@patternfly/react-core/dist/dynamic/components/Spinner';

import messages from '../../locales/Messages';
import './PageLoadingOverlay.scss';

/** Presentational page loading surface: blurred page + PatternFly spinner. */
const PageLoadingOverlay = ({ done = false }: { done?: boolean }) => {
  const intl = useIntl();
  const label = intl.formatMessage(messages.loadingPage);

  return (
    <div className={`chr-c-page-loading-overlay${done ? ' chr-c-page-loading-overlay--done' : ''}`} data-ouia-component-id="page-loading-overlay">
      <Spinner size="xl" aria-label={label} aria-valuetext={label} />
    </div>
  );
};

export default PageLoadingOverlay;
