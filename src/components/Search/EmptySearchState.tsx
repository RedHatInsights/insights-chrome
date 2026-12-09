import React, { Dispatch, SetStateAction } from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';

import { useLoadModule, useRemoteHook } from '@scalprum/react-core';
import { useFlag } from '@unleash/proxy-client-react';

import { EmptyState, EmptyStateBody } from '@patternfly/react-core/dist/dynamic/components/EmptyState';
import { Content } from '@patternfly/react-core/dist/dynamic/components/Content';
import { Title } from '@patternfly/react-core/dist/dynamic/components/Title';
import SearchIcon from '@patternfly/react-icons/dist/dynamic/icons/search-icon';

import './EmptySearchState.scss';

export type ModelsType = {
  VA: string;
};

type VirtualAssistantState = {
  isOpen: boolean;
  currentModel?: string;
  message?: string;
};

const EmptySearchVALink = () => {
  const intl = useIntl();
  const { hookResult: useVirtualAssistant, loading } = useRemoteHook<[VirtualAssistantState, Dispatch<SetStateAction<VirtualAssistantState>>]>({
    scope: 'virtualAssistant',
    module: './state/globalState',
    importName: 'useVirtualAssistant',
  });
  const [module] = useLoadModule(
    {
      scope: 'virtualAssistant',
      module: './state/globalState',
      importName: 'Models',
    },
    {}
  );

  const Models = module as ModelsType;
  const [, setState] = useVirtualAssistant || [null, null];

  return (
    <Content component="p" className="pf-v6-u-text-color-subtle">
      {intl.formatMessage(messages.emptySearchHelpWithAssistant, {
        assistantButton: (
          <button
            type="button"
            onClick={() => {
              if (setState) {
                setState({
                  isOpen: true,
                  currentModel: Models.VA,
                  message: '',
                });
              }
            }}
            disabled={loading || !setState}
            className="pf-v6-c-button pf-m-link pf-m-inline"
          >
            {intl.formatMessage(messages.virtualAssistantLinkText)}
          </button>
        ),
      })}
    </Content>
  );
};

const EmptySearchState = () => {
  const intl = useIntl();
  const isVAEnabled = useFlag('platform.va.environment.enabled');
  const isChatbotTabEnabled = useFlag('platform.chrome.help-panel_chatbot');

  return (
    <EmptyState
      titleText={
        <Title headingLevel="h2" size="lg" className="pf-v6-u-mb-sm">
          {intl.formatMessage(messages.noResultsFound)}
        </Title>
      }
      icon={SearchIcon}
      className="chr-c-search__empty-state pf-v6-u-pt-md"
      variant="xs"
    >
      <EmptyStateBody>
        <Content>
          <Content component="p" className="pf-v6-u-text-color-subtle pf-v6-u-mb-0">
            {intl.formatMessage(messages.emptySearchNoMatch)}
          </Content>
          {isVAEnabled && !isChatbotTabEnabled ? (
            <EmptySearchVALink />
          ) : (
            <Content component="p" className="pf-v6-u-text-color-subtle">
              {intl.formatMessage(messages.emptySearchHelp)}
            </Content>
          )}
        </Content>
      </EmptyStateBody>
    </EmptyState>
  );
};

export default EmptySearchState;
