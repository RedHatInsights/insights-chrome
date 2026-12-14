import React, { useEffect } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import classNames from 'classnames';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import { Bullseye } from '@patternfly/react-core/dist/dynamic/layouts/Bullseye';
import { Switch } from '@patternfly/react-core/dist/dynamic/components/Switch';
import { Content, ContentVariants } from '@patternfly/react-core/dist/dynamic/components/Content';
import { Split, SplitItem } from '@patternfly/react-core/dist/dynamic/layouts/Split';
import {
  hidePreviewBannerAtom,
  isPreviewAtom,
  layoutBannerHiddenAtom,
  previewModalOpenAtom,
  setPreviewSeenAtom,
  togglePreviewWithCheckAtom,
} from '../../state/atoms/releaseAtom';
import BetaInfoModal from './BetaInfoModal';
import { userConfigAtom } from '../../state/atoms/userConfigAtom';
import { degradedStateAtom } from '../../state/atoms/degradedStateAtom';
import { ITLess } from '../../utils/common';
import BetaSwitcherDropdown from './BetaSwitcherDropdown';

import './BetaSwitcher.scss';

const BetaSwitcher = () => {
  const intl = useIntl();
  const [hideBanner, setHideBanner] = useAtom(hidePreviewBannerAtom);
  const layoutHidden = useAtomValue(layoutBannerHiddenAtom);
  const [isPreview, setIsPreview] = useAtom(isPreviewAtom);
  const togglePreviewWithCheck = useSetAtom(togglePreviewWithCheckAtom);
  const setUserPreviewSeen = useSetAtom(setPreviewSeenAtom);
  const [isBetaModalOpen, setIsBetaModalOpen] = useAtom(previewModalOpenAtom);
  const {
    data: { uiPreviewSeen },
  } = useAtomValue(userConfigAtom);
  // When the personalization API failed, preview changes cannot be persisted — disable the toggle.
  const { userPersonalization: userConfigDegraded } = useAtomValue(degradedStateAtom);
  useEffect(() => {
    if (isPreview) {
      // preview should always reset the banner visibility
      setHideBanner(false);
    }
  }, [isPreview, setHideBanner]);

  const handleBetaAccept = () => {
    setIsBetaModalOpen(false);
    setIsPreview(true);
    setUserPreviewSeen();
  };

  const betaInfoModal = !uiPreviewSeen ? <BetaInfoModal isOpen={isBetaModalOpen} toggleOpen={setIsBetaModalOpen} onAccept={handleBetaAccept} /> : null;

  if (hideBanner || layoutHidden) {
    // ITLess never shows the bar, but the settings menu's "Enable Preview mode" still opens this modal
    // for first-time users (togglePreviewWithCheckAtom), so keep it mounted there. Other hidden cases are unchanged.
    return ITLess() ? betaInfoModal : null;
  }

  return (
    <div>
      <Split
        className={classNames('chr-c-beta-switcher pf-v6-u-p-xs', {
          active: isPreview,
        })}
      >
        <SplitItem isFilled>
          <Bullseye>
            <Switch
              ouiaId="PreviewSwitcher"
              id="preview-toggle"
              label={
                <Content className="pf-v6-u-text-color-inverse" component={ContentVariants.small}>
                  {intl.formatMessage(isPreview ? messages.previewModeBanner : messages.productionModeBanner, {
                    WideScreen: (chunks) => <div className="pf-v6-u-display-none pf-v6-u-display-inline-on-md">{chunks}</div>,
                  })}
                </Content>
              }
              aria-label={intl.formatMessage(messages.previewToggle)}
              isChecked={isPreview}
              isDisabled={userConfigDegraded}
              onChange={(_e, checked) => togglePreviewWithCheck(checked)}
              isReversed
            />
          </Bullseye>
        </SplitItem>
        {!isPreview ? (
          <SplitItem>
            <BetaSwitcherDropdown />
          </SplitItem>
        ) : null}
      </Split>
      {betaInfoModal}
    </div>
  );
};

export default BetaSwitcher;
