import React from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import { Menu, MenuContent, MenuGroup, MenuList } from '@patternfly/react-core/dist/dynamic/components/Menu';
import { Divider } from '@patternfly/react-core/dist/dynamic/components/Divider';
import { Alert } from '@patternfly/react-core/dist/dynamic/components/Alert';

import ServiceTile, { ServiceTileProps } from './ServiceTile';
import ChromeLink from '../ChromeLink';
import EmptyState from './EmptyState';
import { bundleMapping, getBundleDisplayTitle } from '../../hooks/useBundle';

type FavoritedBundleProps = {
  bundleName: string | undefined;
  bundleId: string;
  services: ServiceTileProps[];
};

const FavoriteServicesGallery = ({ favoritedServices }: { favoritedServices: ServiceTileProps[] }) => {
  const intl = useIntl();
  const bundles: FavoritedBundleProps[] = [];
  favoritedServices.forEach((service) => {
    const bundleId = service.pathname.split('/')[1];
    const newBundleName = bundleMapping[bundleId];
    if (bundles.some((bundle) => bundle.bundleName === newBundleName)) {
      const index = bundles.findIndex((bundle) => bundle.bundleName === newBundleName);
      bundles[index].services = [...bundles[index].services, service];
    } else {
      bundles.push({
        bundleName: newBundleName,
        bundleId,
        services: [service],
      });
    }
  });

  return (
    <>
      {favoritedServices.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <Menu isPlain>
            <MenuContent>
              {bundles.map((bundle, index) => (
                <React.Fragment key={`${bundle.bundleName}-${index}`}>
                  {index > 0 && <Divider />}
                  <MenuGroup label={getBundleDisplayTitle(bundle.bundleId, intl.formatMessage)}>
                    <MenuList>
                      {bundle.services.map((service) => (
                        <ServiceTile key={service.pathname} {...service} />
                      ))}
                    </MenuList>
                  </MenuGroup>
                </React.Fragment>
              ))}
            </MenuContent>
          </Menu>
          <Alert variant="info" title={intl.formatMessage(messages.addMoreFavoriteServicesTitle)} className="pf-v6-u-m-md" isInline>
            {intl.formatMessage(messages.addMoreFavoriteServicesHint, {
              allServicesLink: <ChromeLink href="/allservices">{intl.formatMessage(messages.viewAllServices)}</ChromeLink>,
            })}
          </Alert>
        </>
      )}
    </>
  );
};

export default FavoriteServicesGallery;
