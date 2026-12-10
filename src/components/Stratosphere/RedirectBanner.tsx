import React from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import { Alert, AlertActionCloseButton } from '@patternfly/react-core/dist/dynamic/components/Alert';
import { Content } from '@patternfly/react-core/dist/dynamic/components/Content';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAtomValue } from 'jotai';
import useMarketplacePartner from '../../hooks/useMarketplacePartner';
import { activeProductAtom } from '../../state/atoms/activeProductAtom';

const RedirectBanner = () => {
  const intl = useIntl();
  const { pathname, hash, state } = useLocation();
  const { partnerId, partner, removePartnerParam } = useMarketplacePartner();
  const navigate = useNavigate();
  const product = useAtomValue(activeProductAtom);

  const handleClose = () => {
    // remove only the flag search param
    const clearedParams = removePartnerParam();
    // only change the search params
    navigate(
      {
        pathname,
        search: clearedParams.toString(),
        hash,
      },
      {
        state,
        replace: true,
      }
    );
  };
  // show the banner only if correct search param exists
  return partnerId ? (
    <Alert
      actionClose={<AlertActionCloseButton data-testid="stratosphere-banner-close" onClose={handleClose} />}
      isInline
      variant="success"
      title={intl.formatMessage(messages.marketplaceBannerAccountsLinked, { partner })}
    >
      <Content>
        {partnerId === 'from-azure' ? (
          <Content component="p">{intl.formatMessage(messages.marketplaceAzureSubscriptionSync)}</Content>
        ) : (
          <Content component="p">
            {intl.formatMessage(messages.marketplaceBannerSubscriptionWait)}{' '}
            {product ? intl.formatMessage(messages.marketplaceBannerManageProduct, { product }) : ''}
          </Content>
        )}
        <a href="#">{intl.formatMessage(messages.marketplaceViewSubscriptionInventory)}</a>
      </Content>
    </Alert>
  ) : null;
};
export default RedirectBanner;
