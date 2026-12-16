import { Divider } from '@patternfly/react-core/dist/dynamic/components/Divider';
import { Flex, FlexItem } from '@patternfly/react-core/dist/dynamic/layouts/Flex';
import { Level, LevelItem } from '@patternfly/react-core/dist/dynamic/layouts/Level';
import { Content } from '@patternfly/react-core/dist/dynamic/components/Content';
import React, { FunctionComponent } from 'react';
import { FormattedMessage } from 'react-intl';
import messages from '../../locales/Messages';

import './footer.scss';

const currentYear = new Date().getFullYear();

const FooterLink: FunctionComponent<{ href: string; label: React.ReactNode }> = ({ href, label }) => (
  <Content>
    <Content component="small">
      <a className="chr-c-footer__link" href={href}>
        {label}
      </a>
    </Content>
  </Content>
);

const Footer = () => (
  <div className="chr-c-footer">
    <Level>
      <LevelItem>
        <img className="chr-c-footer__logo pf-v6-u-mr-3xl" src="/apps/frontend-assets/red-hat-logos/logo.svg" />
      </LevelItem>
      <LevelItem className="pf-v6-u-mr-2xl">
        <Content>
          <Content component="small">
            <FormattedMessage {...messages.marketplaceFooterCopyright} values={{ year: String(currentYear) }} />
          </Content>
        </Content>
      </LevelItem>
      <LevelItem className="pf-v6-u-mr-auto">
        <Flex>
          <FlexItem>
            <FooterLink href="https://www.redhat.com/en/about/privacy-policy" label={<FormattedMessage {...messages.marketplacePrivacyStatement} />} />
          </FlexItem>
          <Divider className="chr-c-footer__divider" inset={{ default: 'insetSm' }} orientation={{ default: 'vertical' }} />
          <FlexItem>
            <FooterLink href="https://www.redhat.com/en/about/terms-use" label={<FormattedMessage {...messages.marketplaceTermsOfService} />} />
          </FlexItem>
          <Divider className="chr-c-footer__divider" inset={{ default: 'insetSm' }} orientation={{ default: 'vertical' }} />
          <FlexItem>
            <FooterLink
              href="https://www.redhat.com/en/about/all-policies-guidelines"
              label={<FormattedMessage {...messages.marketplacePoliciesAndGuidelines} />}
            />
          </FlexItem>
        </Flex>
      </LevelItem>
    </Level>
  </div>
);

export default Footer;
