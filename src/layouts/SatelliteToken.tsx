import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import messages from '../locales/Messages';
import axios from 'axios';
import { useFlag } from '@unleash/proxy-client-react';
import { Button } from '@patternfly/react-core/dist/dynamic/components/Button';
import { Card, CardBody, CardTitle } from '@patternfly/react-core/dist/dynamic/components/Card';
import { ClipboardCopy } from '@patternfly/react-core/dist/dynamic/components/ClipboardCopy';
import { List, ListComponent, ListItem, OrderType } from '@patternfly/react-core/dist/dynamic/components/List';
import { Page, PageSection } from '@patternfly/react-core/dist/dynamic/components/Page';
import SatelliteTable from '../components/Satellite/SatelliteTable';
import IPWhitelistTable from '../components/Satellite/IPWhitelistTable';
import { getEnv } from '../utils/common';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import NotFoundRoute from '../components/NotFoundRoute';
import withChromeIntl from '../components/ChromeIntlProvider/withChromeIntl';

// CLI syntax is copied verbatim and must not be translated.
const LIST_SATELLITE_ORGANIZATIONS_COMMAND = 'hammer organization list';
const ORGANIZATION_ID_PLACEHOLDER = '<organization_id>';

const SatelliteToken: React.FC = () => {
  const intl = useIntl();
  const [token, setToken] = useState('');
  const [error, setError] = useState(null);
  const [isOrgAdmin, setIsOrgAdmin] = useState<boolean>(false);
  const { auth } = useChrome();
  const isITLess = useFlag('platform.chrome.itless');

  if (!isITLess) {
    return <NotFoundRoute />;
  }

  useEffect(() => {
    auth.getUser().then((user) => user && setIsOrgAdmin(!!user?.identity?.user?.is_org_admin));
  }, []);

  const generateToken = () => {
    axios
      .get('/api/identity/certificate/token')
      .then((res) => {
        setToken(res.data.token);
      })
      .catch((err) => {
        console.log(err);
        setError(err);
      });
  };
  const itlessProd = getEnv() === 'frh';
  const satelliteUrl = itlessProd ? 'https://mtls.console.openshiftusgov.com' : 'https://mtls.console.stage.openshiftusgov.com';
  useEffect(() => {
    if (token.length < 1 && error === null) {
      generateToken();
    }
  }, [token]);

  return (
    <div>
      <Page
        className="chr-c-all-services"
        onPageResize={null} // required to disable PF resize observer that causes re-rendring issue
      >
        <PageSection hasBodyWrapper={false} padding={{ default: 'noPadding', md: 'padding', lg: 'padding' }}>
          <Card>
            <CardTitle>{intl.formatMessage(messages.satelliteRegistrationTokenTitle)}</CardTitle>
            <CardBody>
              {intl.formatMessage(messages.satelliteRegistrationTokenInstructions)}
              <div>
                <Button onClick={generateToken}>{intl.formatMessage(messages.satelliteGenerateToken)}</Button>
              </div>
              <ClipboardCopy
                className="pf-v6-u-mt-md"
                isReadOnly
                hoverTip={intl.formatMessage(messages.satelliteClipboardCopy)}
                clickTip={intl.formatMessage(messages.satelliteClipboardCopied)}
              >
                {token}
              </ClipboardCopy>
            </CardBody>
          </Card>

          <Card>
            <CardTitle>{intl.formatMessage(messages.satelliteOrganizationRegistrationTitle)}</CardTitle>
            <CardBody>
              {intl.formatMessage(messages.satelliteOrganizationRegistrationInstructions)}
              <List component={ListComponent.ol} type={OrderType.number}>
                <ListItem>{intl.formatMessage(messages.satelliteRegistrationAddNodes)}</ListItem>
                <ListItem>{intl.formatMessage(messages.satelliteRegistrationCopyToken)}</ListItem>
                <ListItem>{intl.formatMessage(messages.satelliteRegistrationFindOrganizationId)}</ListItem>
                <ClipboardCopy
                  className="pf-v6-u-mt-md"
                  isReadOnly
                  hoverTip={intl.formatMessage(messages.satelliteClipboardCopy)}
                  clickTip={intl.formatMessage(messages.satelliteClipboardCopied)}
                >
                  {LIST_SATELLITE_ORGANIZATIONS_COMMAND}
                </ClipboardCopy>
                <ListItem>{intl.formatMessage(messages.satelliteRegistrationRunTask, { organizationIdPlaceholder: ORGANIZATION_ID_PLACEHOLDER })}</ListItem>
                <ClipboardCopy
                  className="pf-v6-u-mt-md"
                  isReadOnly
                  hoverTip={intl.formatMessage(messages.satelliteClipboardCopy)}
                  clickTip={intl.formatMessage(messages.satelliteClipboardCopied)}
                >
                  {`SATELLITE_RH_CLOUD_URL=${satelliteUrl} org_id=${ORGANIZATION_ID_PLACEHOLDER} foreman-rake rh_cloud:hybridcloud_register`}
                </ClipboardCopy>
              </List>
            </CardBody>
          </Card>
        </PageSection>
        <PageSection hasBodyWrapper={false}>
          <Card>
            <CardTitle>{intl.formatMessage(messages.satelliteRegistrationsTitle)}</CardTitle>
            <CardBody>
              <SatelliteTable />
            </CardBody>
          </Card>
        </PageSection>
        {isOrgAdmin ? (
          <PageSection hasBodyWrapper={false}>
            <Card>
              <CardTitle>{intl.formatMessage(messages.satelliteIpAllowlist)}</CardTitle>
              <CardBody>
                <IPWhitelistTable />
              </CardBody>
            </Card>
          </PageSection>
        ) : null}
      </Page>
    </div>
  );
};

export default withChromeIntl(SatelliteToken);
