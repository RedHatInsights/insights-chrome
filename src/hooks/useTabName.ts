import { useEffect } from 'react';
import { useAtomValue } from 'jotai';
import { useIntl } from 'react-intl';
import messages from '../locales/Messages';
import { activeModuleAtom } from '../state/atoms/activeModuleAtom';
import { chromeModulesAtom } from '../state/atoms/chromeModuleAtom';
import { feoMessagesAtom } from '../state/atoms/feoLocaleAtom';
import { tenantDocumentTitleAtom } from '../state/atoms/pageAtom';
import { updateDocumentTitle } from '../utils/common';
import { localizeModuleTitle } from '../utils/feoLocalization';
import useBreadcrumbsLinks from './useBreadcrumbsLinks';

const useTabName = () => {
  const intl = useIntl();
  const activeModule = useAtomValue(activeModuleAtom);
  const modules = useAtomValue(chromeModulesAtom);
  const feoMessages = useAtomValue(feoMessagesAtom);
  const titleOwner = useAtomValue(tenantDocumentTitleAtom);
  const pathname = window.location.pathname;
  const [, bundle, ...pages] = useBreadcrumbsLinks();
  const bundleTitle = bundle?.title;
  const page = pages[pages.length - 1]?.title ?? '';
  const parent = pages[pages.length - 2]?.title;
  // Only overlay a module title already used by a page breadcrumb. Do not
  // introduce a title fallback while navigation loads or for routes without it.
  const breadcrumbShowsModuleTitle = !!page && parent === undefined && !!activeModule && modules[activeModule]?.defaultDocumentTitle === page;
  const pageTitle = breadcrumbShowsModuleTitle ? localizeModuleTitle(page, activeModule, feoMessages) : page;

  useEffect(() => {
    if (titleOwner?.pathname === pathname) {
      updateDocumentTitle(titleOwner.title, titleOwner.noSuffix, feoMessages);
      return;
    }
    if (bundleTitle === undefined || (parent === undefined && !pageTitle.trim())) {
      return;
    }
    document.title =
      parent !== undefined
        ? intl.formatMessage(messages.tabTitleWithParent, { page: pageTitle, parent, bundle: bundleTitle })
        : intl.formatMessage(messages.tabTitle, { page: pageTitle, bundle: bundleTitle });
  }, [bundleTitle, pageTitle, parent, intl, titleOwner, pathname, feoMessages]);
};

export default useTabName;
