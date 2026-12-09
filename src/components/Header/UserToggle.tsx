import './UserToggle.scss';

import { Dropdown, DropdownItem, DropdownList } from '@patternfly/react-core/dist/dynamic/components/Dropdown';
import { ITLess, isProd as isProdEnv } from '../../utils/common';
import React, { useContext, useRef, useState } from 'react';

import ChromeLink from '../ChromeLink/ChromeLink';
import { Divider } from '@patternfly/react-core/dist/dynamic/components/Divider';
import { EllipsisVIcon } from '@patternfly/react-icons/dist/dynamic/icons/ellipsis-v-icon';
import { MenuToggle } from '@patternfly/react-core/dist/dynamic/components/MenuToggle';
import QuestionCircleIcon from '@patternfly/react-icons/dist/dynamic/icons/question-circle-icon';
import { Tooltip } from '@patternfly/react-core/dist/dynamic/components/Tooltip';
import UserIcon from './UserIcon';
import classNames from 'classnames';
import messages from '../../locales/Messages';
import { useIntl } from 'react-intl';
import ChromeAuthContext from '../../auth/ChromeAuthContext';
import { buildAccountConsoleUrl, buildCurrentReturnTo } from '../../utils/languageResolution';
import { useFlag } from '@unleash/proxy-client-react';
import { useOrgOptIn } from '../../hooks/useOrgOptIn';
import { Panel } from '@patternfly/react-core/dist/dynamic/components/Panel';
import { PanelMain } from '@patternfly/react-core/dist/dynamic/components/Panel';
import { PanelMainBody } from '@patternfly/react-core/dist/dynamic/components/Panel';
import { DescriptionList } from '@patternfly/react-core/dist/dynamic/components/DescriptionList';
import { DescriptionListGroup } from '@patternfly/react-core/dist/dynamic/components/DescriptionList';
import { DescriptionListTerm } from '@patternfly/react-core/dist/dynamic/components/DescriptionList';
import { DescriptionListDescription } from '@patternfly/react-core/dist/dynamic/components/DescriptionList';
import type { UserMenuConfig } from './Header';

const DropdownItems = ({
  username = '',
  isOrgAdmin,
  accountNumber,
  orgId,
  isInternal,
  extraItems = [],
  userMenu,
}: {
  username?: string;
  isOrgAdmin?: boolean;
  accountNumber?: string;
  orgId?: string;
  isInternal?: boolean;
  extraItems?: React.ReactNode[];
  userMenu?: UserMenuConfig;
}) => {
  const isProd = isProdEnv();
  const isITLessEnv = ITLess();
  const intl = useIntl();
  const accountNumberTooltip = `${intl.formatMessage(messages.useAccountNumber)}`;
  const questionMarkRef = useRef(null);
  const { logout, ssoUrl } = useContext(ChromeAuthContext);
  const enableMyAccessLanding = useFlag('platform.chrome.my-user-access-landing-page');
  const { v2OptedIn } = useOrgOptIn();
  const v2WorkspacesEnabled = v2OptedIn === true;
  const myAccessPath = enableMyAccessLanding ? '/iam/user-access/overview' : '/iam/my-user-access';

  return [
    <Panel key="read-only-info" className="pf-v6-u-text-color-subtle">
      <PanelMain>
        <PanelMainBody>
          <DescriptionList isCompact>
            <DescriptionListGroup>
              <DescriptionListTerm>{intl.formatMessage(messages.username)}</DescriptionListTerm>
              <DescriptionListDescription>{username}</DescriptionListDescription>
              {isOrgAdmin && <DescriptionListDescription>{intl.formatMessage(messages.orgAdministrator)}</DescriptionListDescription>}
            </DescriptionListGroup>
            {accountNumber && (
              <Tooltip triggerRef={questionMarkRef} id="accountNumber-tooltip" content={accountNumberTooltip}>
                <DescriptionListGroup>
                  {!isITLessEnv && (
                    <>
                      <DescriptionListTerm>
                        {intl.formatMessage(messages.accountNumber)}
                        <span ref={questionMarkRef} className="visible-pointer pf-v6-u-ml-sm">
                          <QuestionCircleIcon />
                        </span>
                      </DescriptionListTerm>
                      <DescriptionListDescription>{accountNumber}</DescriptionListDescription>
                    </>
                  )}
                  {isInternal && <DescriptionListDescription>{intl.formatMessage(messages.internalUser)}</DescriptionListDescription>}
                </DescriptionListGroup>
              </Tooltip>
            )}
            {orgId && (
              <DescriptionListGroup data-ouia-component-id="chrome-user-org-id">
                <DescriptionListTerm>{intl.formatMessage(messages.orgId)}</DescriptionListTerm>
                <DescriptionListDescription>{orgId}</DescriptionListDescription>
              </DescriptionListGroup>
            )}
          </DescriptionList>
        </PanelMainBody>
      </PanelMain>
    </Panel>,
    <Divider component="li" key="separator" />,
    <React.Fragment key="Account details wrapper">
      {/* Without an SSO URL (a partial auth context, as in some test fixtures)
          there is no account console to link to. */}
      {!isITLessEnv && userMenu?.showMyProfile && ssoUrl && (
        // Opens in the same tab and carries the console return trip: coming
        // back from the account console re-auths silently (OIDCProvider) so
        // profile changes — including the language — apply immediately. The
        // dropdown re-renders on open, so the return URL reflects the page
        // the user is on when they open the menu.
        <DropdownItem key="Account details" to={buildAccountConsoleUrl(ssoUrl, buildCurrentReturnTo())} component="a">
          {intl.formatMessage(messages.accountDetails)}
        </DropdownItem>
      )}
    </React.Fragment>,
    <React.Fragment key="My user access wrapper">
      {userMenu?.showMyUserAccess && (
        <DropdownItem
          component={({ className }) => (
            <ChromeLink className={className} href={myAccessPath} appId="rbac">
              {v2WorkspacesEnabled ? intl.formatMessage(messages.myAccess) : intl.formatMessage(messages.myUserAccess)}
            </ChromeLink>
          )}
          key="My user access"
        />
      )}
    </React.Fragment>,
    <React.Fragment key="user prefs wrapper">
      {userMenu?.showUserPreferences && (
        <DropdownItem
          component={({ className }) => (
            <ChromeLink className={className} href="/settings/notifications/user-preferences" appId="userPreferences">
              {intl.formatMessage(messages.userPreferences)}
            </ChromeLink>
          )}
          key="User preferences"
        />
      )}
    </React.Fragment>,
    <React.Fragment key="internal wrapper">
      {isInternal && isProd && userMenu?.showInternal && (
        <DropdownItem
          key="Internal"
          component={({ className }) => (
            <ChromeLink className={className} href="/internal/access-requests" appId="internal">
              {intl.formatMessage(messages.internal)}
            </ChromeLink>
          )}
        />
      )}
    </React.Fragment>,
    <React.Fragment key="logout wrapper">
      {userMenu?.showLogout && (
        <DropdownItem key="logout" component="button" onClick={logout}>
          {intl.formatMessage(messages.logout)}
        </DropdownItem>
      )}
    </React.Fragment>,
    extraItems,
  ];
};

export type UserToggleProps = {
  isSmall?: boolean;
  extraItems?: React.ReactNode[];
  userMenu?: UserMenuConfig;
};

const UserToggle = ({ isSmall = false, extraItems = [], userMenu }: UserToggleProps) => {
  const intl = useIntl();
  const [isOpen, setIsOpen] = useState(false);
  const {
    user: {
      identity: { user, account_number, internal },
    },
  } = useContext(ChromeAuthContext);
  const name = user?.first_name + ' ' + user?.last_name;

  const onSelect = (event: any) => {
    if (['A', 'BUTTON'].includes(event.target.tagName)) {
      setIsOpen(!isOpen);
    }
  };

  const onToggle = () => {
    setIsOpen((prev) => !prev);
  };
  return (
    <Dropdown
      popperProps={{
        position: 'right',
      }}
      aria-label={intl.formatMessage(messages.userMenuOverflowActions)}
      ouiaId="chrome-user-menu"
      onSelect={onSelect}
      onOpenChange={setIsOpen}
      toggle={(toggleRef) => (
        <MenuToggle
          ref={toggleRef}
          isExpanded={isOpen}
          onClick={onToggle}
          variant={isSmall ? 'plain' : undefined}
          className={classNames('data-hj-suppress', 'sentry-mask', { 'pf-v6-u-pr-lg pf-v6-u-pl-lg': isSmall })}
          {...(isSmall
            ? {
                id: 'UserMenu',
                'widget-type': 'UserMenu',
              }
            : {
                icon: <UserIcon />,
              })}
        >
          {isSmall ? <EllipsisVIcon /> : name}
        </MenuToggle>
      )}
      className="chr-c-dropdown-user-toggle"
      isOpen={isOpen}
    >
      <DropdownList>
        {/* Bad PF typings, child nodes can be used */}
        {/* eslint-disable-next-line @typescript-eslint/ban-ts-comment */}
        {/* @ts-ignore */}
        <DropdownItems
          username={user?.username}
          isOrgAdmin={user?.is_org_admin}
          accountNumber={account_number}
          orgId={internal?.org_id}
          isInternal={user?.is_internal}
          extraItems={extraItems}
          userMenu={userMenu}
        />
      </DropdownList>
    </Dropdown>
  );
};

// TODO update this to use account_id
export default UserToggle;
