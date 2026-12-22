import React from 'react';
import { useIntl } from 'react-intl';
import { Skeleton } from '@patternfly/react-core/dist/dynamic/components/Skeleton';

import messages from '../../locales/Messages';

/** Loading placeholder for the Lightwell subnav; keeps the band's height while items resolve. */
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
