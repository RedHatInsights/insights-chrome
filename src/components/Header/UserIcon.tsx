import React, { useContext, useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import { Avatar } from '@patternfly/react-core/dist/dynamic/components/Avatar';

import ImgAvatar from '../../../static/images/img_avatar.svg';
import ChromeAuthContext from '../../auth/ChromeAuthContext';

const UserIcon = () => {
  const intl = useIntl();
  const auth = useContext(ChromeAuthContext);
  const [avatar, setAvatar] = useState(ImgAvatar);

  const getImage = (img: HTMLImageElement) => {
    if (img.width === 140) {
      setAvatar(img.src);
    }
  };

  useEffect(() => {
    const img = new Image();
    img.src = `https://access.redhat.com/api/users/avatar/${auth.user.identity.user?.username ?? ''}/`;
    img.onload = () => getImage(img);
  }, []);

  return <Avatar src={avatar} alt={intl.formatMessage(messages.userAvatarAlt)} size="sm" />;
};

export default UserIcon;
