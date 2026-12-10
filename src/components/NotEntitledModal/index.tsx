import { Button } from '@patternfly/react-core/dist/dynamic/components/Button';
import { Modal, ModalVariant } from '@patternfly/react-core/dist/dynamic/deprecated/components/Modal';
import { Title } from '@patternfly/react-core/dist/dynamic/components/Title';
import { Stack, StackItem } from '@patternfly/react-core/dist/dynamic/layouts/Stack';
import React from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import { useLocation, useNavigate } from 'react-router-dom';
import notEntitledData from './notEntitledData';

import './styles.scss';

const NOT_ENTITLED_PARAM = 'not_entitled';

const NotEntitledModal = () => {
  const intl = useIntl();
  const navigate = useNavigate();
  const { search, pathname } = useLocation();
  const params = new URLSearchParams(search);
  const notEntitled = params.has(NOT_ENTITLED_PARAM);
  const notEntitledValue = params.get(NOT_ENTITLED_PARAM)!;
  const entitlementData = notEntitledData.find(({ entitlement }) => entitlement === notEntitledValue);

  const handleModalToggle = () => {
    navigate(
      {
        pathname,
        search: undefined,
      },
      {
        replace: true,
      }
    );
  };

  if (!notEntitled || !entitlementData) {
    return null;
  }

  const title = intl.formatMessage(entitlementData.emptyTitle);

  return (
    <Modal
      className="chr-c-error-modal"
      variant={ModalVariant.medium}
      app-entitlement={entitlementData.emptyID}
      isOpen={true}
      onClose={handleModalToggle}
      aria-label={title}
      header={
        <Title headingLevel="h2" size="2xl" className="chr-c-error-modal__header">
          {title}
        </Title>
      }
    >
      <Stack hasGutter className="chr-c-error-modal__content">
        <StackItem className="chr-c-error-modal__content--image">
          {entitlementData.image && (
            <img
              className="chr-c-application-info__logo"
              aria-hidden
              src={entitlementData.image}
              alt={intl.formatMessage(messages.entitlementLogoAlt, { product: intl.formatMessage(entitlementData.title) })}
            />
          )}
        </StackItem>
        <StackItem className="chr-c-error-modal__content--body">
          {intl.formatMessage(entitlementData.emptyText, {
            paragraphBreak: () => (
              <>
                <br />
                <br />
              </>
            ),
          })}
        </StackItem>
        <StackItem className="chr-c-error-modal__content--footer">
          {entitlementData.emptyAction?.primary && (
            <Button
              variant="primary"
              onClick={() => {
                if (entitlementData.emptyAction?.primary?.navigate) {
                  window.location.href = entitlementData.emptyAction.primary.navigate;
                }
              }}
            >
              {intl.formatMessage(entitlementData.emptyAction.primary.title)}
            </Button>
          )}
          <section className="chr-c-error-modal__content--footer-secondary">
            {entitlementData.emptyAction?.secondary && entitlementData.emptyAction.secondary.navigate && (
              <Button
                variant="link"
                onClick={() => {
                  window.location.href = entitlementData.emptyAction?.secondary?.navigate || '#';
                }}
              >
                {intl.formatMessage(messages.entitlementLearnMore)}
              </Button>
            )}
            {entitlementData.emptyAction?.secondary && !entitlementData.emptyAction.secondary.navigate && (
              <Button variant="link">{intl.formatMessage(messages.entitlementLearnMore)}</Button>
            )}
            <Button variant="link" onClick={handleModalToggle}>
              {intl.formatMessage(entitlementData.emptyAction?.close?.title ?? messages.close)}
            </Button>
          </section>
        </StackItem>
      </Stack>
    </Modal>
  );
};

export default NotEntitledModal;
