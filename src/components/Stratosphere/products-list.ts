import messages from '../../locales/Messages';

const productsList = [
  {
    img: '/apps/frontend-assets/platform-logos/rhel.svg',
    description: messages.marketplaceOsImageDescription,
    link: {
      href: '/insights/dashboard',
      appId: 'dashboard',
      label: messages.marketplaceCreateOsImage,
    },
  },
  {
    img: '/apps/frontend-assets/platform-logos/openshift.svg',
    description: messages.marketplaceClusterDescription,
    link: {
      href: '/openshift',
      appId: 'openshift',
      label: messages.marketplaceCreateCluster,
    },
  },
  {
    img: '/apps/frontend-assets/platform-logos/ansible-automation-platform.svg',
    description: messages.marketplaceAnsibleDescription,
    link: {
      href: '/ansible/ansible-dashboard',
      appId: 'ansibleDashboard',
      label: messages.ansibleAutomationPlatformName,
    },
  },
  {
    img: '/apps/frontend-assets/platform-logos/application-services.svg',
    description: messages.marketplaceApplicationServicesDescription,
    link: {
      href: '/application-services/overview',
      appId: 'applicationServices',
      label: messages.applicationServicesName,
    },
  },
];

export default productsList;
