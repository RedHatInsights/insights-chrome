import type { IntlShape, MessageDescriptor } from 'react-intl';
import messages from '../locales/Messages';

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

// Chrome API and local search continue to use the canonical English titles.
export const bundleMapping: Record<string, string> = Object.fromEntries(
  Object.entries(bundleTitleMessages).map(([id, message]) => [id, message.defaultMessage])
);

export function getBundleDisplayTitle(bundleId: string, formatMessage: IntlShape['formatMessage']): string | undefined {
  if (Object.prototype.hasOwnProperty.call(bundleTitleMessages, bundleId)) {
    return formatMessage(bundleTitleMessages[bundleId]);
  }
}

const useBundle = () => {
  const bundleId = getUrl('bundle');
  return { bundleId, bundleTitle: bundleMapping[bundleId] || bundleId };
};

export default useBundle;
