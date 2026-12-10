import React from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import { Modal, ModalVariant } from '@patternfly/react-core/dist/dynamic/deprecated/components/Modal';
import WrenchIcon from '@patternfly/react-icons/dist/dynamic/icons/wrench-icon';
import { Label } from '@patternfly/react-core/dist/dynamic/components/Label';
import { Content } from '@patternfly/react-core/dist/dynamic/components/Content';
import { Title } from '@patternfly/react-core/dist/dynamic/components/Title';
import { Button } from '@patternfly/react-core/dist/dynamic/components/Button';

const BetaInfoModal = ({ onAccept, isOpen, toggleOpen }: { toggleOpen: (isOpen: boolean) => void; isOpen: boolean; onAccept: () => void }) => {
  const intl = useIntl();
  const Header = () => (
    <Title headingLevel="h1" size="2xl">
      {intl.formatMessage(messages.previewModalTitle)}{' '}
      <Label>
        <WrenchIcon />
      </Label>
    </Title>
  );
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => toggleOpen(false)}
      variant={ModalVariant.small}
      header={<Header />}
      aria-label={intl.formatMessage(messages.previewInformation)}
      actions={[
        <Button key="enable-preview" variant="primary" type="button" onClick={onAccept}>
          {intl.formatMessage(messages.turnOnPreview)}
        </Button>,
        <Button key="cancel" variant="link" type="button" onClick={() => toggleOpen(false)}>
          {intl.formatMessage(messages.cancel)}
        </Button>,
      ]}
    >
      <Content>
        <Content component="p">
          {intl.formatMessage(messages.previewModalExplanation, {
            lifecycleLink: (
              <a href="https://access.redhat.com/support/policy/updates/hybridcloud-console/lifecycle" target="_blank" rel="noreferrer">
                {intl.formatMessage(messages.previewLifecycleLinkText)}
              </a>
            ),
          })}
        </Content>
      </Content>
    </Modal>
  );
};

export default BetaInfoModal;
