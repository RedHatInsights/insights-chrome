import { useEffect } from 'react';
import { useIntl } from 'react-intl';
import messages from '../locales/Messages';
import useBreadcrumbsLinks from './useBreadcrumbsLinks';

const useTabName = () => {
  const intl = useIntl();
  const [, bundle, ...pages] = useBreadcrumbsLinks();
  const bundleTitle = bundle?.title;
  const page = pages[pages.length - 1]?.title ?? '';
  const parent = pages[pages.length - 2]?.title;

  useEffect(() => {
    // The breadcrumbs can be empty while navigation files load.
    if (bundleTitle === undefined || (parent === undefined && page.length <= 1)) {
      return;
    }
    document.title =
      parent !== undefined
        ? intl.formatMessage(messages.tabTitleWithParent, { page, parent, bundle: bundleTitle })
        : intl.formatMessage(messages.tabTitle, { page, bundle: bundleTitle });
  }, [bundleTitle, page, parent, intl]);
};

export default useTabName;
