import React from 'react';
import { useIntl } from 'react-intl';
import { Skeleton } from '@patternfly/react-core/dist/dynamic/components/Skeleton';

import messages from '../../locales/Messages';
import './LightwellNavigation.scss';

/**
 * Loading placeholder for the Lightwell subnav. The navigation owns the band
 * and its reserved height; shell fallbacks compose this instead of drawing
 * their own tab placeholders.
 */
const LightwellNavSkeleton = (): React.JSX.Element => {
  const intl = useIntl();

  return (
    <div className="chr-c-lightwell-nav-loading" role="status" aria-label={intl.formatMessage(messages.lightwellNavigationLabel)}>
      <Skeleton width="110px" height="16px" />
      <Skeleton width="62px" height="16px" />
      <Skeleton width="72px" height="16px" />
      <Skeleton width="96px" height="16px" />
    </div>
  );
};

export default LightwellNavSkeleton;
