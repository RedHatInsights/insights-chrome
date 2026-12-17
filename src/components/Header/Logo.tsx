import React, { memo } from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import lightThemeLogo from '../../../static/images/logo.svg';
import darkThemeLogo from '../../../static/images/logo-dark.svg';
import { Brand } from '@patternfly/react-core/dist/dynamic/components/Brand';
import { layoutLightwellHeaderAtom } from '../../state/atoms/releaseAtom';
import { useAtomValue } from 'jotai';
import { useDarkModeIsDark } from '../../chrome/darkModeStoreBridge';

const LIGHTWELL_LOGO_DARK = '/apps/frontend-assets/partners-icons/lightwell-logomark-dark.svg';
const LIGHTWELL_LOGO_LIGHT = '/apps/frontend-assets/partners-icons/lightwell-logomark-light.svg';

const LOGO_HEIGHT = '37px';

const Logo = () => {
  const intl = useIntl();
  const isLightwellHeader = useAtomValue(layoutLightwellHeaderAtom);
  const isDark = useDarkModeIsDark();

  const lightwellLogo = isDark ? LIGHTWELL_LOGO_DARK : LIGHTWELL_LOGO_LIGHT;
  const rhLogo = isDark ? darkThemeLogo : lightThemeLogo;

  const src = isLightwellHeader ? lightwellLogo : rhLogo;
  const alt = intl.formatMessage(isLightwellHeader ? messages.lightwellLogoAlt : messages.redHatLogoAlt);

  return <Brand className="chr-c-brand" src={src} alt={alt} heights={{ default: LOGO_HEIGHT }} />;
};

export default memo(Logo);
