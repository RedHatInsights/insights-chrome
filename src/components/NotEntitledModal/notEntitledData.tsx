import type { MessageDescriptor } from 'react-intl';
import messages from '../../locales/Messages';

export type EntitlementData = {
  entitlement: string;
  title: MessageDescriptor;
  image?: string;
  emptyTitle: MessageDescriptor;
  emptyText: MessageDescriptor;
  emptyID: string;
  emptyAction?: {
    secondary?: {
      navigate: string;
    };
    primary?: {
      navigate: string;
      title: MessageDescriptor;
    };
    close?: {
      title: MessageDescriptor;
    };
  };
};

const notEntitledData: EntitlementData[] = [
  {
    entitlement: 'ansible',
    title: messages.entitlementAnsibleProduct,
    image: '/apps/frontend-assets/background-images/collage-anisble-ai-sparkles.svg',
    emptyTitle: messages.entitlementAnsibleTitle,
    emptyText: messages.entitlementAnsibleBody,
    emptyID: 'ansible',
    emptyAction: {
      primary: {
        title: messages.entitlementTryIt,
        navigate: 'https://www.redhat.com/en/technologies/management/ansible/try-it',
      },
      secondary: {
        navigate: 'https://www.ansible.com/products/automation-platform?extIdCarryOver=true&intcmp=701f20000012m1qAAA&sc_cid=701f2000001Css0AAC',
      },
      close: {
        title: messages.entitlementNotNow,
      },
    },
  },
  {
    entitlement: 'insights',
    image: '/apps/frontend-assets/background-images/collage-rhel-icon-sparkles.svg',
    title: messages.entitlementInsightsProduct,
    emptyTitle: messages.entitlementInsightsTitle,
    emptyText: messages.entitlementInsightsBody,
    emptyID: 'insights',
    emptyAction: {
      primary: {
        title: messages.entitlementRequestTrial,
        navigate: 'https://www.redhat.com/en/technologies/linux-platforms/enterprise-linux/try-it',
      },
      secondary: {
        navigate: 'https://www.redhat.com/en/technologies/linux-platforms/enterprise-linux',
      },
      close: {
        title: messages.entitlementNotNow,
      },
    },
  },
  {
    entitlement: 'subscriptions',
    image: '/apps/frontend-assets/background-images/collage-ai-inference-time-purple.svg',
    title: messages.subscriptionsName,
    emptyTitle: messages.subscriptionsName,
    emptyID: 'subscription-watch',
    emptyText: messages.entitlementSubscriptionsBody,
    emptyAction: {
      primary: {
        title: messages.entitlementContactUs,
        navigate: 'https://access.redhat.com/account-team',
      },
      close: {
        title: messages.entitlementNotNow,
      },
    },
  },
  {
    entitlement: 'cost_management',
    image: '/apps/frontend-assets/background-images/collage-openshift-virt-server-white.svg',
    emptyTitle: messages.entitlementCostManagementTitle,
    emptyID: 'cost-management',
    emptyText: messages.entitlementCostManagementBody,
    emptyAction: {
      primary: {
        title: messages.entitlementLearnMore,
        navigate: 'https://www.redhat.com/en/technologies/cloud-computing/openshift',
      },
      close: {
        title: messages.entitlementNotNow,
      },
    },
    title: messages.costManagementName,
  },
];

export default notEntitledData;
