import React from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';

import { Dialog } from '@rhds/elements/react/rh-dialog/rh-dialog.js';
import { FooterCopyright } from '@rhds/elements/react/rh-footer/rh-footer-copyright.js';
import { FooterUniversal } from '@rhds/elements/react/rh-footer/rh-footer-universal.js';

import '@rhds/elements/rh-footer/rh-footer-lightdom.css';

import CookieConsentElement from './CookieConsentElement';
import './Footer.scss';

const ChromeFooter = () => {
  const intl = useIntl();
  return (
    <React.Fragment>
      <Dialog trigger="browser-support-link" variant="small">
        <h3 slot="header">{intl.formatMessage(messages.browserSupportDialogTitle)}</h3>
        <p>{intl.formatMessage(messages.browserSupportPolicy)}</p>
        <h4>{intl.formatMessage(messages.browserCookiesAndJavascriptHeading)}</h4>
        <p>{intl.formatMessage(messages.browserFeatureRequirements)}</p>
        <ul>
          <li>{intl.formatMessage(messages.browserAcceptCookiesRequirement)}</li>
          <li>{intl.formatMessage(messages.browserExecuteJavascriptRequirement)}</li>
        </ul>
        <h4>{intl.formatMessage(messages.specificBrowserSupportHeading)}</h4>
        <p>{intl.formatMessage(messages.supportedBrowserReleases)}</p>
        <ul>
          <li>{intl.formatMessage(messages.firefoxProductName)}</li>
          <li>{intl.formatMessage(messages.chromeBrowserProductName)}</li>
          <li>{intl.formatMessage(messages.safariProductName)}</li>
          <li>{intl.formatMessage(messages.edgeProductName)}</li>
        </ul>
      </Dialog>
      <FooterUniversal>
        <h3 slot="links-primary" className="pf-v6-u-w-100 pf-v6-u-pb-md">
          {intl.formatMessage(messages.footerAboutHeading)}
        </h3>
        <ul slot="links-primary">
          <li>
            <a href="https://redhat.com/en/about/company">{intl.formatMessage(messages.footerAboutRedHat)}</a>
          </li>
          <li>
            <a href="https://redhat.com/en/jobs">{intl.formatMessage(messages.footerJobs)}</a>
          </li>
          <li>
            <a href="https://redhat.com/en/events">{intl.formatMessage(messages.footerEvents)}</a>
          </li>
          <li>
            <a href="https://redhat.com/en/about/office-locations">{intl.formatMessage(messages.footerLocations)}</a>
          </li>
          <li>
            <a href="https://redhat.com/en/contact">{intl.formatMessage(messages.footerContactRedHat)}</a>
          </li>
          <li>
            <a href="https://redhat.com/en/blog">{intl.formatMessage(messages.footerRedHatBlog)}</a>
          </li>
          <li>
            <a href="https://redhat.com/en/about/our-culture/inclusion">{intl.formatMessage(messages.footerInclusion)}</a>
          </li>
          <li>
            <a href="https://coolstuff.redhat.com/">{intl.formatMessage(messages.footerCoolStuffStore)}</a>
          </li>
          <li>
            <a href="https://www.redhat.com/en/summit">{intl.formatMessage(messages.footerRedHatSummit)}</a>
          </li>
        </ul>
        <h3 slot="links-secondary" className="pf-v6-u-w-100 pf-v6-u-pb-md">
          {intl.formatMessage(messages.footerPrivacyAndLegalHeading)}
        </h3>
        <ul slot="links-secondary">
          <li>
            <a href="https://redhat.com/en/about/privacy-policy">{intl.formatMessage(messages.footerPrivacyStatement)}</a>
          </li>
          <li>
            <a href="https://redhat.com/en/about/terms-use">{intl.formatMessage(messages.footerTermsOfUse)}</a>
          </li>
          <li>
            <a href="https://redhat.com/en/about/all-policies-guidelines">{intl.formatMessage(messages.footerPoliciesAndGuidelines)}</a>
          </li>
          <li>
            <a href="https://redhat.com/en/about/digital-accessibility">{intl.formatMessage(messages.footerDigitalAccessibility)}</a>
          </li>
          <li>
            <a href="#" id="browser-support-link">
              {intl.formatMessage(messages.footerBrowserSupportLink)}
            </a>
          </li>
          <CookieConsentElement />
        </ul>
        <FooterCopyright slot="links-secondary" className="pf-v6-u-pt-md">
          {intl.formatMessage(messages.footerCopyright)}
        </FooterCopyright>
      </FooterUniversal>
    </React.Fragment>
  );
};

export default ChromeFooter;
