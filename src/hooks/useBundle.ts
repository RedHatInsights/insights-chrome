import { useAtomValue } from 'jotai';
import { useIntl } from 'react-intl';
import type { IntlShape, MessageDescriptor } from 'react-intl';
import messages from '../locales/Messages';
import { feoMessagesAtom } from '../state/atoms/feoLocaleAtom';
import { FeoMessages, localizeBundleTitle } from '../utils/feoLocalization';

export const isAnsible = (sections: string[]) => (sections.includes('ansible') && sections.includes('insights') ? 1 : 0);

export function getUrl(type?: string, pathname = window.location.pathname) {
  if (['/'].includes(pathname)) {
    return 'landing';
  }

  const sections = pathname.split('/');

  return type === 'bundle' ? sections[1] : sections[2 + isAnsible(sections)];
}

const bundleTitleMessages: Record<string, MessageDescriptor & { defaultMessage: string }> = {
  'application-services': messages.applicationServicesName,
  openshift: messages.openShiftName,
  ansible: messages.ansibleAutomationPlatformName,
  insights: messages.rhelName,
  settings: messages.settingsTooltip,
  landing: messages.home,
  allservices: messages.home,
  iam: messages.iamBundleName,
  internal: messages.internal,
  quay: messages.quayName,
  subscriptions: messages.subscriptionServicesName,
  docs: messages.documentationBundleName,
  'user-preferences': messages.userPreferences,
  lightwell: messages.lightwellProductName,
  support: messages.supportBundleName,
};

// Canonical English titles for the Chrome API and local search.
export const bundleMapping: Record<string, string> = Object.fromEntries(
  Object.entries(bundleTitleMessages).map(([id, message]) => [id, message.defaultMessage])
);

export function getBundleDisplayTitle(bundleId: string, formatMessage: IntlShape['formatMessage']): string | undefined {
  if (Object.prototype.hasOwnProperty.call(bundleTitleMessages, bundleId)) {
    return formatMessage(bundleTitleMessages[bundleId]);
  }
}

/**
 * Bundle id and title for the current URL, localized with the given FEO
 * messages (English without them). Plain function, not a hook: it backs
 * chrome.getBundleData() and chrome.updateDocumentTitle(), which tenant apps
 * call from effects and callbacks outside a render.
 */
export function getBundleData(feoMessages: FeoMessages = {}) {
  const bundleId = getUrl('bundle');
  const bundleTitle = localizeBundleTitle(bundleMapping[bundleId] || bundleId, bundleId, feoMessages);
  return { bundleId, bundleTitle };
}

const useBundle = () => {
  const { formatMessage } = useIntl();
  const feoMessages = useAtomValue(feoMessagesAtom);
  const bundleId = getUrl('bundle');
  const displayTitle = getBundleDisplayTitle(bundleId, formatMessage) ?? bundleId;
  return { bundleId, bundleTitle: localizeBundleTitle(displayTitle, bundleId, feoMessages) };
};

export default useBundle;
