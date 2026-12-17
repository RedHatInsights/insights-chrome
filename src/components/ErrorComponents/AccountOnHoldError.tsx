import React from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import { AxiosError } from 'axios';
import NotAuthorized from '@redhat-cloud-services/frontend-components/NotAuthorized';
import sanitizeHtml from 'sanitize-html';

const ON_HOLD_MARK = 'Insights authorization failed - ERROR_EXPORT_CONTROL:';

export const checkAccountOnHold = (error: any) => {
  return error?.response?.data?.errors?.[0]?.detail.includes(ON_HOLD_MARK);
};

const AccountOnHoldError = ({ error }: { error: AxiosError<{ errors: { detail: string }[] }> }) => {
  const intl = useIntl();
  const data = error.response?.data.errors[0].detail;
  const description = <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(data!) }}></div>;
  return <NotAuthorized bodyText={description} serviceName={intl.formatMessage(messages.hybridCloudConsoleServiceName)} />;
};

export default AccountOnHoldError;
