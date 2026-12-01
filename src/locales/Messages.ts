import { defineMessages } from 'react-intl';

export default defineMessages({
  favoriteServiceAction: {
    id: 'favoriteServiceAction',
    description: 'Accessible name for the star button that adds the named service to Favorites. serviceName is the service title.',
    defaultMessage: 'Favorite {serviceName}',
  },
  unfavoriteServiceAction: {
    id: 'unfavoriteServiceAction',
    description: 'Accessible name for the star button that removes the named service from Favorites. serviceName is the service title.',
    defaultMessage: 'Unfavorite {serviceName}',
  },
  allServicesMenuToggle: {
    id: 'allServicesMenuToggle',
    description: 'Accessible name for the icon button that opens the All Services menu in the header.',
    defaultMessage: 'All services',
  },
  hybridCloudConsoleProductName: {
    id: 'hybridCloudConsoleProductName',
    description: 'Product name shown on the header button that opens the All Services menu.',
    defaultMessage: 'Red Hat Hybrid Cloud Console',
  },
  serviceCategories: {
    id: 'serviceCategories',
    description: 'Accessible name for the category sidebar in the All Services menu.',
    defaultMessage: 'Service categories',
  },
  favoritesCategory: {
    id: 'favoritesCategory',
    description: 'Short label for the Favorites category in the All Services menu on narrow screens.',
    defaultMessage: 'Favorites',
  },
  myFavoriteServicesMenu: {
    id: 'myFavoriteServicesMenu',
    description: 'Label and heading for the user’s saved services in the All Services menu.',
    defaultMessage: 'My Favorite services',
  },
  closeServicesMenu: {
    id: 'closeServicesMenu',
    description: 'Accessible name for the close button in the All Services menu.',
    defaultMessage: 'Close menu',
  },
  platformsCategory: {
    id: 'platformsCategory',
    description: 'Heading above the platform product links in the All Services sidebar.',
    defaultMessage: 'Platforms',
  },
  lightwellProductName: {
    id: 'lightwellProductName',
    description: 'Product name used as both a section heading and a link in the All Services sidebar.',
    defaultMessage: 'Lightwell',
  },
  servicesCategoryWithLink: {
    id: 'servicesCategoryWithLink',
    description: 'Heading in the All Services sidebar with an adjacent link to the full services directory. Keep the AllServicesLink tag around the link.',
    defaultMessage: 'Services <AllServicesLink>View all services</AllServicesLink>',
  },
  ansibleAutomationPlatformProductName: {
    id: 'ansibleAutomationPlatformProductName',
    description: 'Product name used as a platform link in the All Services sidebar.',
    defaultMessage: 'Red Hat Ansible Automation Platform',
  },
  enterpriseLinuxProductName: {
    id: 'enterpriseLinuxProductName',
    description: 'Product name used as a platform link in the All Services sidebar.',
    defaultMessage: 'Red Hat Enterprise Linux',
  },
  openShiftProductName: {
    id: 'openShiftProductName',
    description: 'Product name used as a platform link in the All Services sidebar.',
    defaultMessage: 'Red Hat OpenShift',
  },
  betaInfoModalLabel: {
    id: 'betaInfoModalLabel',
    description: 'Accessible name for the dialog that opens when a menu item requires Preview mode.',
    defaultMessage: 'Beta info modal',
  },
  previewModalTitle: {
    id: 'previewModalTitle',
    description: 'Heading for the dialog that asks the user to turn on Preview mode.',
    defaultMessage: 'Preview',
  },
  previewInformation: {
    id: 'previewInformation',
    description: 'Accessible name for the dialog that explains Preview mode before turning it on.',
    defaultMessage: 'Preview information',
  },
  turnOnPreview: {
    id: 'turnOnPreview',
    description: 'Button in the Preview info modal that turns Preview mode on.',
    defaultMessage: 'Turn on',
  },
  previewModalExplanation: {
    id: 'previewModalExplanation',
    description: 'Body of the Preview info modal. Keep the LifecycleLink tag around the link to the console lifecycle policy.',
    defaultMessage: 'You can enable Preview mode to try out upcoming features that are in technology preview. <LifecycleLink>Learn more</LifecycleLink>.',
  },
  previewModeBanner: {
    id: 'previewModeBanner',
    description: 'Switch label when Preview mode is on. Keep the WideScreen tag around the instruction shown only on wider screens.',
    defaultMessage: "You're in Hybrid Cloud Console Preview mode. <WideScreen> To return to production, turn off Preview mode</WideScreen>",
  },
  productionModeBanner: {
    id: 'productionModeBanner',
    description: 'Switch label when production mode is on. Keep the WideScreen tag around the instruction shown only on wider screens.',
    defaultMessage: "You're in Hybrid Cloud Console production mode. <WideScreen> To see new pre-production features, turn on Preview mode</WideScreen>",
  },
  previewToggle: {
    id: 'previewToggle',
    description: 'Accessible name for the banner switch that turns Preview mode on or off.',
    defaultMessage: 'preview-toggle',
  },
  previewSettingsHint: {
    id: 'previewSettingsHint',
    description: 'Help text under the option to hide the Preview banner. CogIcon inserts the Settings gear icon.',
    defaultMessage: 'You can enable "Preview" from the Settings menu <CogIcon></CogIcon> at any time.',
  },
  hidePreviewBannerMenuLabel: {
    id: 'hidePreviewBannerMenuLabel',
    description: 'Accessible name for the ellipsis button that opens the Preview banner menu.',
    defaultMessage: 'hide preview banner',
  },
  hidePreviewBanner: {
    id: 'hidePreviewBanner',
    description: 'Menu item that hides the banner without changing the current mode.',
    defaultMessage: 'Hide "Preview" banner',
  },
  breadcrumbFavoritesToggle: {
    id: 'breadcrumbFavoritesToggle',
    description: 'Accessible name for the star button that opens the Favorites actions next to the breadcrumbs.',
    defaultMessage: 'Toggle',
  },
  addToFavorites: {
    id: 'addToFavorites',
    description: 'Breadcrumb menu item that saves the current page in Favorites.',
    defaultMessage: 'Add to Favorites',
  },
  removeFromFavorites: {
    id: 'removeFromFavorites',
    description: 'Breadcrumb menu item that removes the current page from Favorites.',
    defaultMessage: 'Remove from Favorites',
  },
  viewAllFavorites: {
    id: 'viewAllFavorites',
    description: 'Breadcrumb menu link to the page listing all of the user’s favorites.',
    defaultMessage: 'View all Favorites',
  },
  selectedOrganizationLabel: {
    id: 'selectedOrganizationLabel',
    description: 'Accessible name for the organization switcher button.',
    defaultMessage: 'Selected organization:',
  },
  selectedOrganizationWithId: {
    id: 'selectedOrganizationWithId',
    description: 'Visible label of the organization switcher button. orgId is the currently selected organization identifier.',
    defaultMessage: 'Organization: {orgId}',
  },
  organizationIdUnavailable: {
    id: 'organizationIdUnavailable',
    description: 'Placeholder displayed for a request with no organization identifier in the organization switcher.',
    defaultMessage: 'N/A',
  },
  showLess: {
    id: 'showLess',
    description: 'Button label that collapses the expanded details of an error.',
    defaultMessage: 'Show less',
  },
  favoritingIllustrationAlt: {
    id: 'favoritingIllustrationAlt',
    description: 'Alternative text for the illustration in the empty favorite services panel.',
    defaultMessage: 'favoriting image',
  },
  noFavoritedServices: {
    id: 'noFavoritedServices',
    description: 'Heading in the empty favorite services panel when the user has not saved any services.',
    defaultMessage: 'No favorited services',
  },
  addFirstFavoriteService: {
    id: 'addFirstFavoriteService',
    description: 'Instruction in the empty favorite services panel explaining how to populate the list.',
    defaultMessage: 'Add a service to your favorites to get started here.',
  },
  viewAllServices: {
    id: 'viewAllServices',
    description: 'Link or button from a favorite services panel to the full services directory.',
    defaultMessage: 'View all services',
  },
  myFavoriteServicesLanding: {
    id: 'myFavoriteServicesLanding',
    description: 'Heading of the favorite services widget on the landing page.',
    defaultMessage: 'My favorite services',
  },
  addMoreFavoriteServicesTitle: {
    id: 'addMoreFavoriteServicesTitle',
    description: 'Heading of the informational alert below the list of saved services.',
    defaultMessage: 'Want to add more favorites?',
  },
  addMoreFavoriteServicesHint: {
    id: 'addMoreFavoriteServicesHint',
    description: 'Alert explaining how to add more favorites. Keep the AllServicesLink tag around the link to the full services directory.',
    defaultMessage: 'Get quick access to your favorite services. To add more services to your favorites, <AllServicesLink>View all services</AllServicesLink>',
  },
  feedbackModalLabel: {
    id: 'feedbackModalLabel',
    description: 'Accessible name for the dialog where users submit feedback about the console.',
    defaultMessage: 'Feedback modal',
  },
  feedbackIllustrationAlt: {
    id: 'feedbackIllustrationAlt',
    description: 'Alternative text for the illustration at the top of the feedback dialog.',
    defaultMessage: 'feedback illustration',
  },
  browserSupportDialogTitle: {
    id: 'browserSupportDialogTitle',
    description: 'Heading of the browser support dialog opened from the footer.',
    defaultMessage: 'Browser Support',
  },
  browserSupportPolicy: {
    id: 'browserSupportPolicy',
    description: 'Opening paragraph of the footer’s browser support dialog explaining how Red Hat chooses supported browsers.',
    defaultMessage:
      'Red Hat captures and regularly reviews statistical data from our actual web visitors and registered users, rather than generic industry data, to identify the browsers we need to support in alignment with our customers’ needs. Additionally, to safeguard customer data, only browsers which receive security updates from the browser manufacturer are considered for support. We have implemented this policy to ensure that we can provide an excellent experience to a wide user base.',
  },
  browserCookiesAndJavascriptHeading: {
    id: 'browserCookiesAndJavascriptHeading',
    description: 'Subheading of the browser support dialog introducing required browser features.',
    defaultMessage: 'Cookies and Javascript ',
  },
  browserFeatureRequirements: {
    id: 'browserFeatureRequirements',
    description: 'Introduction to the list of required browser features in the browser support dialog.',
    defaultMessage: 'To successfully interact with our websites and services, your browser must meet the following feature requirements:',
  },
  browserAcceptCookiesRequirement: {
    id: 'browserAcceptCookiesRequirement',
    description: 'List item in the browser support dialog stating the cookies requirement.',
    defaultMessage: 'The browser must be configured to accept cookies',
  },
  browserExecuteJavascriptRequirement: {
    id: 'browserExecuteJavascriptRequirement',
    description: 'List item in the browser support dialog stating the JavaScript requirement.',
    defaultMessage: 'The browser must be configured to execute JavaScript',
  },
  specificBrowserSupportHeading: {
    id: 'specificBrowserSupportHeading',
    description: 'Subheading of the browser support dialog introducing the supported browsers list.',
    defaultMessage: 'Specific browser support ',
  },
  supportedBrowserReleases: {
    id: 'supportedBrowserReleases',
    description: 'Introduction to the list of browsers, specifying which releases Red Hat supports.',
    defaultMessage: "We validate against and fully support our customers' use of the past two major releases of the following browsers:",
  },
  firefoxProductName: {
    id: 'firefoxProductName',
    description: 'Product name in the supported browsers list.',
    defaultMessage: 'Mozilla Firefox',
  },
  chromeBrowserProductName: {
    id: 'chromeBrowserProductName',
    description: 'Product name in the supported browsers list.',
    defaultMessage: 'Google Chrome',
  },
  safariProductName: {
    id: 'safariProductName',
    description: 'Product name in the supported browsers list.',
    defaultMessage: 'Apple Safari',
  },
  edgeProductName: {
    id: 'edgeProductName',
    description: 'Product name in the supported browsers list.',
    defaultMessage: 'Microsoft Edge',
  },
  footerAboutHeading: {
    id: 'footerAboutHeading',
    description: 'Footer section heading above the links about Red Hat as a company.',
    defaultMessage: 'About',
  },
  footerAboutRedHat: {
    id: 'footerAboutRedHat',
    description: 'Footer link to the Red Hat company overview.',
    defaultMessage: 'About Red Hat',
  },
  footerJobs: {
    id: 'footerJobs',
    description: 'Footer link to open positions and careers at Red Hat.',
    defaultMessage: 'Jobs',
  },
  footerEvents: {
    id: 'footerEvents',
    description: 'Footer link to the Red Hat event listings.',
    defaultMessage: 'Events',
  },
  footerLocations: {
    id: 'footerLocations',
    description: 'Footer link to Red Hat office locations.',
    defaultMessage: 'Locations',
  },
  footerContactRedHat: {
    id: 'footerContactRedHat',
    description: 'Footer link to Red Hat contact information.',
    defaultMessage: 'Contact Red Hat',
  },
  footerRedHatBlog: {
    id: 'footerRedHatBlog',
    description: 'Footer link to the official Red Hat blog.',
    defaultMessage: 'Red Hat Blog',
  },
  footerInclusion: {
    id: 'footerInclusion',
    description: 'Footer link to information about inclusion in Red Hat’s workplace culture.',
    defaultMessage: 'Inclusion at Red Hat',
  },
  footerCoolStuffStore: {
    id: 'footerCoolStuffStore',
    description: 'Store name used as the footer link to Red Hat merchandise.',
    defaultMessage: 'Cool Stuff Store',
  },
  footerRedHatSummit: {
    id: 'footerRedHatSummit',
    description: 'Event name used as the footer link to Red Hat’s annual technology conference.',
    defaultMessage: 'Red Hat Summit',
  },
  footerPrivacyAndLegalHeading: {
    id: 'footerPrivacyAndLegalHeading',
    description: 'Footer section heading above privacy notices and legal policies.',
    defaultMessage: 'Privacy and legal',
  },
  footerPrivacyStatement: {
    id: 'footerPrivacyStatement',
    description: 'Footer link to Red Hat’s privacy notice.',
    defaultMessage: 'Privacy statement',
  },
  footerTermsOfUse: {
    id: 'footerTermsOfUse',
    description: 'Footer link to the legal terms governing use of Red Hat websites.',
    defaultMessage: 'Terms of use',
  },
  footerPoliciesAndGuidelines: {
    id: 'footerPoliciesAndGuidelines',
    description: 'Footer link to the directory of Red Hat policies and guidelines.',
    defaultMessage: 'All policies and guidelines',
  },
  footerDigitalAccessibility: {
    id: 'footerDigitalAccessibility',
    description: 'Footer link to Red Hat’s digital accessibility information.',
    defaultMessage: 'Digital accessibility',
  },
  footerBrowserSupportLink: {
    id: 'footerBrowserSupportLink',
    description: 'Footer link that opens the dialog listing supported browsers.',
    defaultMessage: 'Browser support',
  },
  footerCopyright: {
    id: 'footerCopyright',
    description: 'Copyright notice displayed at the bottom of the console footer.',
    defaultMessage: '© 2026 Red Hat',
  },
  tagsHelpPopover: {
    id: 'tagsHelpPopover',
    description: 'Accessible name for the help popover explaining tag filters in the global filter.',
    defaultMessage: 'Tags help Popover',
  },
  tagsHelpButton: {
    id: 'tagsHelpButton',
    description: 'Accessible name for the question-mark button that opens global tag filter help.',
    defaultMessage: 'Tags help',
  },
  tagsModalTabName: {
    id: 'tagsModalTabName',
    description: 'Noun for the tab in the global tag filter modal. The shared TagModal prefixes this with “All ”.',
    defaultMessage: 'tags',
  },
  activationTitle: {
    id: 'activationTitle',
    description: 'Thank you for submitting your activation request',
    defaultMessage: 'Thank you for submitting your activation request',
  },
  activationDescription: {
    id: 'activationDescription',
    description: 'Red Hat will be in touch within 1 business day to confirm your subscription benefits are ready to be activated.',
    defaultMessage: 'Red Hat will be in touch within 1 business day to confirm your subscription benefits are ready to be activated.',
  },
  segmentError: {
    id: 'segmentError',
    description: 'Context used outside of its Provider!',
    defaultMessage: 'Context used outside of its Provider!',
  },
  changesComing: {
    id: 'changesComing',
    description: 'Changes are coming to cloud.redhat.com on July 29.',
    defaultMessage: 'Changes are coming to cloud.redhat.com on July 29.',
  },
  learnMore: {
    id: 'learnMore',
    description: 'Learn more on our blog.',
    defaultMessage: 'Learn more on our blog.',
  },
  viewChanged: {
    id: 'viewChanged',
    description: 'View has changed',
    defaultMessage: 'View has changed',
  },
  viewAsCustomer: {
    id: 'viewAsCustomer',
    description: 'You are now viewing console.redhat.com as a customer, and will be interacting with real customer data.',
    defaultMessage: 'You are now viewing console.redhat.com as a customer, and will be interacting with real customer data.',
  },
  newRequestReview: {
    id: 'newRequestReview',
    description: 'You have a new access request that needs your review',
    defaultMessage: 'You have a new access request that needs your review',
  },
  noLongerHaveAccess: {
    id: 'noLongerHaveAccess',
    description: `You no longer have access to account {accountId}.`,
    defaultMessage: `You no longer have access to account {accountId}.`,
  },
  somethingWentWrong: {
    id: 'somethingWentWrong',
    description: 'Something went wrong',
    defaultMessage: 'Something went wrong',
  },
  globalRuntimeErrorId: {
    id: 'globalRuntimeErrorId',
    description: 'Global runtime error Id',
    defaultMessage: 'Sentry error ID: {errorId}',
  },
  problemProcessingRequestWithSupportLink: {
    id: 'problemProcessingRequestWithSupportLink',
    description: 'Feedback submission error with an inline link to Red Hat support. Keep the SupportLink tag around the link.',
    defaultMessage:
      'There was a problem processing the request. Try reloading the page. If the problem persists, contact <SupportLink>Red Hat support</SupportLink>.',
  },
  problemProcessingRequestWithSupportAndStatusLinks: {
    id: 'problemProcessingRequestWithSupportAndStatusLinks',
    description:
      'Error page instructions with inline links to support and service status. Keep SupportLink and StatusLink tags around their corresponding links.',
    defaultMessage:
      'There was a problem processing the request. Try reloading the page. If the problem persists, contact <SupportLink>Red Hat support</SupportLink> or check our <StatusLink>Status page</StatusLink> for known outages.',
  },
  statusPage: {
    id: 'statusPage',
    description: 'Status page',
    defaultMessage: 'Status page',
  },
  helpPanel: {
    id: 'helpPanel',
    description: 'Help panel',
    defaultMessage: 'Help panel',
  },
  helpPanelTooltip: {
    id: 'helpPanelTooltip',
    description: 'Help panel tooltip describing available resources',
    defaultMessage: 'Learning resources, API documentation, Support Case Management, Ask Red Hat assistant, and more.',
  },
  languageNotAvailableTitle: {
    id: 'languageNotAvailableTitle',
    description: 'Language notification title shown when the selected SSO profile language has no translation catalog.',
    defaultMessage: 'Language not available',
  },
  languageNotAvailableBody: {
    id: 'languageNotAvailableBody',
    description: 'Language notification body explaining the console fell back to English because the selected language is not supported.',
    defaultMessage: 'The language you selected is not available in Hybrid Cloud Console, we switched it back to English.',
  },
  languageSelectAnother: {
    id: 'languageSelectAnother',
    description: 'Link to the SSO account console shown in the unsupported-language notification.',
    defaultMessage: 'Select another language',
  },
  languagePreferredAvailableTitle: {
    id: 'languagePreferredAvailableTitle',
    description: 'Language notification title shown when the browser language has a translation catalog the user is not using.',
    defaultMessage: 'Preferred language available',
  },
  languagePreferredAvailableBody: {
    id: 'languagePreferredAvailableBody',
    description:
      'Language notification body suggesting a switch to the browser language, which Hybrid Cloud Console now supports. {language} is the browser language display name.',
    defaultMessage: '{language} language is supported by Hybrid Cloud Console now. Would you like to switch to it?',
  },
  languageSwitch: {
    id: 'languageSwitch',
    description: 'Link to the SSO account console shown in the preferred-language notification.',
    defaultMessage: 'Switch language',
  },
  languageDontAskAgain: {
    id: 'languageDontAskAgain',
    description: 'Action in the language notifications that permanently hides the notification; the close button only hides it for the current session.',
    defaultMessage: "Don't ask again",
  },
  tryAgain: {
    id: 'tryAgain',
    description: 'Try again',
    defaultMessage: 'Try again',
  },
  returnToHomepage: {
    id: 'returnToHomepage',
    description: 'Return to home page',
    defaultMessage: 'Return to home page',
  },
  shareYourFeedback: {
    id: 'shareYourFeedback',
    description: 'Share your feedback with us!',
    defaultMessage: 'Share your feedback with us!',
  },
  enterFeedback: {
    id: 'enterFeedback',
    description: 'Enter your feedback: Do not include any personal information or other sensitive information.',
    defaultMessage: 'Enter your feedback: Do not include any personal information or other sensitive information.',
  },
  researchOpportunities: {
    id: 'researchOpportunities',
    description: 'Yes, I would like to hear about research opportunities',
    defaultMessage: 'Yes, I would like to hear about research opportunities',
  },
  learnAboutResearchOpportunities: {
    id: 'learnAboutResearchOpportunities',
    description: 'Learn about opportunities to share your feedback with our User Research Team.',
    defaultMessage: 'Learn about opportunities to share your feedback with our User Research Team.',
  },
  weNeverSharePersonalInformation: {
    id: 'weNeverSharePersonalInformation',
    description: 'We never share your personal information, and you can opt out at any time.',
    defaultMessage: 'We never share your personal information, and you can opt out at any time.',
  },
  email: {
    id: 'email',
    description: 'Email',
    defaultMessage: 'Email',
  },
  submitFeedback: {
    id: 'submitFeedback',
    description: 'Submit feedback',
    defaultMessage: 'Submit feedback',
  },
  cancel: {
    id: 'cancel',
    description: 'Cancel',
    defaultMessage: 'Cancel',
  },
  feedback: {
    id: 'feedback',
    description: 'Feedback',
    defaultMessage: 'Feedback',
  },
  tellAboutExperience: {
    id: 'tellAboutExperience',
    description: 'Tell us about your experience',
    defaultMessage: 'Tell us about your experience',
  },
  helpUsImproveHCC: {
    id: 'helpUsImproveHCC',
    description: 'Help us improve the Red Hat Hybrid Cloud Console.',
    defaultMessage: 'Help us improve the Red Hat Hybrid Cloud Console.',
  },
  shareFeedback: {
    id: 'shareFeedback',
    description: 'Share feedback',
    defaultMessage: 'Share feedback',
  },
  howIsConsoleExperience: {
    id: 'howIsConsoleExperience',
    description: 'What has your console experience been like so far?',
    defaultMessage: 'What has your console experience been like so far?',
  },
  reportBug: {
    id: 'reportBug',
    description: 'Report a bug',
    defaultMessage: 'Report a bug',
  },
  describeBug: {
    id: 'describeBug',
    description: 'Describe the bug you encountered. For urgent issues, open a support case instead.',
    defaultMessage: 'Describe the bug you encountered. For urgent issues, open a support case instead.',
  },
  openSupportCase: {
    id: 'openSupportCase',
    description: 'Open a support case ',
    defaultMessage: 'Open a support case ',
  },
  getSupport: {
    id: 'getSupport',
    description: 'Get help from Red Hat support.',
    defaultMessage: 'Get help from Red Hat support.',
  },
  submitOnlyInStageProd: {
    id: 'submitOnlyInStageProd',
    description: 'Submitting feedback only works in prod and stage',
    defaultMessage: 'Submitting feedback only works in prod and stage',
  },
  feedbackSent: {
    id: 'feedbackSent',
    description: 'Feedback Sent',
    defaultMessage: 'Feedback Sent',
  },
  thankYouForFeedback: {
    id: 'thankYouForFeedback',
    description: 'Thank you, we appreciate your feedback.',
    defaultMessage: 'Thank you, we appreciate your feedback.',
  },
  close: {
    id: 'close',
    description: 'Close',
    defaultMessage: 'Close',
  },
  showMore: {
    id: 'showMore',
    description: 'Show more',
    defaultMessage: 'Show more',
  },
  resetFilters: {
    id: 'resetFilters',
    description: 'Reset filters',
    defaultMessage: 'Reset filters',
  },
  noInventoryPermissions: {
    id: 'noInventoryPermissions',
    description: 'You do not have the required inventory permissions to perform this action',
    defaultMessage: 'You do not have the required inventory permissions to perform this action',
  },
  globalFilterNotApplicable: {
    id: 'globalFilterNotApplicable',
    description: 'Global filter is not applicable for this page',
    defaultMessage: 'Global filter is not applicable for this page',
  },
  filterResults: {
    id: 'filterResults',
    description: 'Filter results',
    defaultMessage: 'Filter results',
  },
  selectTagsOrSIDs: {
    id: 'selectTagsOrSIDs',
    description: 'Select one or more tags',
    defaultMessage: 'Select one or more tags',
  },
  name: {
    id: 'name',
    description: 'Name',
    defaultMessage: 'Name',
  },
  value: {
    id: 'value',
    description: 'Value',
    defaultMessage: 'Value',
  },
  tagSources: {
    id: 'tagSources',
    description: 'Tag sources',
    defaultMessage: 'Tag sources',
  },
  tagsFilter: {
    id: 'tagsFilter',
    description: 'Tags filter',
    defaultMessage: 'Tags filter',
  },
  filterTags: {
    id: 'filterTags',
    description: 'Filter tags',
    defaultMessage: 'Filter tags',
  },
  SIDsFilter: {
    id: 'SIDsFilter',
    description: 'SIDs Filter',
    defaultMessage: 'SIDs Filter',
  },
  filterSAPIDs: {
    id: 'filterSAPIDs',
    description: 'Filter SAP IDs',
    defaultMessage: 'Filter SAP IDs',
  },
  findAppOrService: {
    id: 'findAppOrService',
    description: 'Find a service',
    defaultMessage: 'Find a service',
  },
  noMatchingAppsFound: {
    id: 'noMatchingAppsFound',
    description: 'No matching applications or services found.',
    defaultMessage: 'No matching applications or services found.',
  },
  tryChangingSearch: {
    id: 'tryChangingSearch',
    description: 'This filter criteria matches no applications or services. Try changing your input filter.',
    defaultMessage: 'This filter criteria matches no applications or services. Try changing your input filter.',
  },
  personalAccount: {
    id: 'personalAccount',
    description: 'Personal account',
    defaultMessage: 'Personal account',
  },
  noResults: {
    id: 'noResults',
    description: 'No results',
    defaultMessage: 'No results',
  },
  searchAccount: {
    id: 'searchAccount',
    description: 'Search account',
    defaultMessage: 'Search account',
  },
  login: {
    id: 'login',
    description: 'Log in',
    defaultMessage: 'Log in',
  },
  stopUsing: {
    id: 'stopUsing',
    description: 'Stop using',
    defaultMessage: 'Stop using',
  },
  use: {
    id: 'use',
    description: 'Use',
    defaultMessage: 'Use',
  },
  betaRelease: {
    id: 'betaRelease',
    description: 'the preview release',
    defaultMessage: 'the preview release',
  },
  supportOptions: {
    id: 'supportOptions',
    description: 'Support options',
    defaultMessage: 'Support options',
  },
  apiDocumentation: {
    id: 'apiDocumentation',
    description: 'API documentation',
    defaultMessage: 'API documentation',
  },
  insightsRhelDocumentation: {
    id: 'insightsRhelDocumentation',
    description: 'Insights for RHEL Documentation',
    defaultMessage: 'Insights for RHEL Documentation',
  },
  demoMode: {
    id: 'demoMode',
    description: 'Demo mode',
    defaultMessage: 'Demo mode',
  },
  globalLearningResourcesPage: {
    id: 'globalLearningResourcesPage',
    description: 'All learning resources',
    defaultMessage: 'All learning resources',
  },
  loggedOut: {
    id: 'loggedOut',
    description: 'You have successfully logged out.',
    defaultMessage: 'You have successfully logged out.',
  },
  useAccountNumber: {
    id: 'useAccountNumber',
    description:
      "Use this number when contacting Red Hat for support. If you've never had a subscription in your account, you may not see an account number here.",
    defaultMessage:
      "Use this number when contacting Red Hat for support. If you've never had a subscription in your account, you may not see an account number here.",
  },
  accountNumber: {
    id: 'accountNumber',
    description: 'Account number:',
    defaultMessage: 'Account number:',
  },
  orgId: {
    id: 'orgId',
    description: 'Org ID:',
    defaultMessage: 'Org ID:',
  },
  orgAdministrator: {
    id: 'orgAdministrator',
    description: 'Org. Administrator',
    defaultMessage: 'Org. Administrator',
  },
  internalUser: {
    id: 'internalUser',
    description: 'Internal user',
    defaultMessage: 'Internal user',
  },
  accountDetails: {
    id: 'accountDetails',
    description: 'Link to the SSO account details page in the user menu; opens the account console with the console return trip',
    defaultMessage: 'Account details',
  },
  myAccess: { id: 'myAccess', description: 'My Access', defaultMessage: 'My Access' },
  myUserAccess: { id: 'myUserAccess', description: 'My User Access', defaultMessage: 'My User Access' },
  userPreferences: {
    id: 'userPreferences',
    description: 'User Preferences',
    defaultMessage: 'User Preferences',
  },
  internal: {
    id: 'internal',
    description: 'Internal',
    defaultMessage: 'Internal',
  },
  logout: {
    id: 'logout',
    description: 'Log out',
    defaultMessage: 'Log out',
  },
  home: {
    id: 'home',
    description: 'Home',
    defaultMessage: 'Home',
  },
  viewingAsAccount: {
    id: 'viewingAsAccount',
    description: 'Viewing as Account {selectedAccountNumber}',
    defaultMessage: 'Viewing as Account {selectedAccountNumber}',
  },
  viewRequest: {
    id: 'viewRequest',
    description: 'View request',
    defaultMessage: 'View request',
  },
  username: {
    id: 'username',
    description: 'Username:',
    defaultMessage: 'Username:',
  },
  authFailure: {
    id: 'authFailure',
    description: 'Authorization failure',
    defaultMessage: 'Authorization failure',
  },
  accessRestricted: {
    id: 'accessRestricted',
    description: 'Access to this page is reserved for third party IDP token from users on authorized accounts.',
    defaultMessage: 'Access to this page is reserved for third party IDP token from users on authorized accounts.',
  },
  tryUsingDifferentAccount: {
    id: 'tryUsingDifferentAccount',
    description: 'Try using different account',
    defaultMessage: 'Try using different account',
  },
  quickStarts: {
    id: 'quickStarts',
    description: 'Quick starts',
    defaultMessage: 'Quick starts',
  },
  learnHowTo: {
    id: 'learnHowTo',
    description: 'Learn how to create, import, and run applications with step-by-step instructions and tasks.',
    defaultMessage: 'Learn how to create, import, and run applications with step-by-step instructions and tasks.',
  },
  unableToLoadQuickstartsContent: {
    id: 'unableToLoadQuickstartsContent',
    description: 'Unable to load the quickstarts content.',
    defaultMessage: 'Unable to load the quickstarts content.',
  },
  thereWillBeACatalgPage: {
    id: 'thereWillBeACatalgPage',
    description: 'There will be a catalog page for {bundle} bundle',
    defaultMessage: 'There will be a catalog page for {bundle} bundle',
  },
  tryThisFeatureInBeta: {
    id: 'tryThisFeatureInBeta',
    description:
      'Try this feature in our Preview Environment on console.redhat.com/preview. The Preview Environment allows you to interact with new features in an active development space. Because preview pre-release software is still being developed, you may encounter bugs or flaws in availability, stability, data, or performance.',
    defaultMessage:
      'Try this feature in our Preview Environment on console.redhat.com/preview. The Preview Environment allows you to interact with new features in an active development space. Because preview pre-release software is still being developed, you may encounter bugs or flaws in availability, stability, data, or performance.',
  },
  afterBetaUse: {
    id: 'afterBetaUse',
    description:
      'After you use a feature in preview, you’ll stay in the Preview Environment until you manually exit the preview release. Leave the Preview Environment any time by clicking on the settings (gear) icon or preview icon in the top toolbar.',
    defaultMessage:
      'After you use a feature in preview, you’ll stay in the Preview Environment until you manually exit the preview release. Leave the Preview Environment any time by clicking on the settings (gear) icon or preview icon in the top toolbar.',
  },
  useFeatureInBeta: {
    id: 'useFeatureInBeta',
    description: 'Use feature in preview',
    defaultMessage: 'Use feature in preview',
  },
  learnMoreABoutBeta: {
    id: 'learnMoreABoutBeta',
    description: 'Learn more about Preview Environment',
    defaultMessage: 'Learn more about Preview Environment',
  },
  permissionErrorDescription: {
    id: 'permissionErrorDescription',
    description: 'Guidance on the permission-denied page. Keep the MuaLink rich-text tag around the link to the My Access page.',
    defaultMessage:
      'Contact your organization administrator(s) for more information or visit <MuaLink>My Access</MuaLink> to learn more about your permissions.',
  },
  permissionErrorDetail: {
    id: 'permissionErrorDetail',
    description: 'Additional detail on the permission-denied page. The message placeholder contains the error detail returned by the service.',
    defaultMessage: 'Detail: {message}.',
  },
  filterByTags: {
    id: 'filterByTags',
    description: 'Placeholder to indicate ',
    defaultMessage: 'Filter by tags',
  },
  filterByTagsPopoverHeader: {
    id: 'filterByTagsPopoverHeader',
    description: 'Popover Header',
    defaultMessage: 'Tags',
  },
  filterByTagsPopoverContent: {
    id: 'filterByTagsPopoverContent',
    description: 'Complete help text in the tags popover. Keep SatelliteLink around the imported link and ClientConfigurationGuideLink around the guide link.',
    defaultMessage:
      'Tagging can be used to classify further and organize your hosts shown within the Insights inventory. If connected to a Satellite, tags from that Satellite can be <SatelliteLink>imported</SatelliteLink>. Additionally, you can define your own tags via the Insights-Client configuration. Please see our <ClientConfigurationGuideLink>Client Configuration Guide</ClientConfigurationGuideLink> for more details. Please note that Workload tags are automatically added by the Insights service.',
  },
  reportABug: {
    id: 'reportABug',
    description: 'Report a bug',
    defaultMessage: 'Report a bug',
  },
  describeReportBugWithSupportCaseLink: {
    id: 'describeReportBugWithSupportCaseLink',
    description: 'Bug report instructions with an inline link to open a support case. Keep SupportCaseLink around the link.',
    defaultMessage:
      'Describe the bug you encountered. Include where it is located and what action caused it. If this issue is urgent or blocking your workflow, <SupportCaseLink>Open a support case</SupportCaseLink>.',
  },
  describeBugUrgentCases: {
    id: 'describeBugUrgentCases',
    description: 'Describe the bug you encountered. For urgent issues, open a support case instead.',
    defaultMessage: 'Describe the bug you encountered. For urgent issues, open a support case instead.',
  },
  addDescription: {
    id: 'addDescription',
    description: 'Add description',
    defaultMessage: 'Add description',
  },
  back: {
    id: 'back',
    description: 'Back',
    defaultMessage: 'Back',
  },
  informRedhatDirection: {
    id: 'informRedhatDirection',
    description: 'Inform the direction of Red Hat',
    defaultMessage: 'Inform the direction of Red Hat',
  },
  informDirectionDescriptionWithResearchTeamLink: {
    id: 'informDirectionDescriptionWithResearchTeamLink',
    description: 'Research opportunity description with an inline link to the User Research Team. Keep ResearchTeamLink around the link.',
    defaultMessage:
      'By participating in feedback sessions, usability tests, and interviews with our <ResearchTeamLink>User Research Team</ResearchTeamLink>, your feedback will directly influence the future of Red Hat’s products. Opt in below to hear about future research opportunities via email.',
  },
  bugReported: {
    id: 'bugReported',
    description: 'Bug Reported',
    defaultMessage: 'Bug Reported',
  },
  teamWillReviewBug: {
    id: 'teamWillReviewBug',
    description: 'We appreciate your feedback and our team will review your report shortly',
    defaultMessage: 'We appreciate your feedback and our team will review your report shortly',
  },
  responseSent: {
    id: 'responseSent',
    description: 'Response sent',
    defaultMessage: 'Response sent',
  },
  thankYouForInterest: {
    id: 'thankYouForInterest',
    description: 'Thank you for your interest in user research. You have been added to our mailing list.',
    defaultMessage: 'Thank you for your interest in user research. You have been added to our mailing list.',
  },
  joinMailingList: {
    id: 'joinMailingList',
    description: 'Join mailing list',
    defaultMessage: 'Join mailing list',
  },
  askRedHat: {
    id: 'askRedHat',
    description: 'Ask Red Hat',
    defaultMessage: 'Ask Red Hat',
  },
  glassEffect: {
    id: 'glassEffect',
    description: 'Glass effect',
    defaultMessage: 'Glass effect',
  },
  glassEffectDescription: {
    id: 'glassEffectDescription',
    description: 'Frosted glass effect',
    defaultMessage: 'Frosted glass effect',
  },
  contrast: {
    id: 'contrast',
    description: 'Contrast',
    defaultMessage: 'Contrast',
  },
  contrastSystem: {
    id: 'contrastSystem',
    description: 'System',
    defaultMessage: 'System',
  },
  contrastDefault: {
    id: 'contrastDefault',
    description: 'Default',
    defaultMessage: 'Default',
  },
  contrastHigh: {
    id: 'contrastHigh',
    description: 'High contrast',
    defaultMessage: 'High contrast',
  },
  contrastGlass: {
    id: 'contrastGlass',
    description: 'Glass effect option in contrast mode',
    defaultMessage: 'Glass',
  },
  contrastMode: {
    id: 'contrastMode',
    description: 'Contrast mode',
    defaultMessage: 'Contrast mode',
  },
  theme: {
    id: 'theme',
    description: 'Theme',
    defaultMessage: 'Theme',
  },
  themeDefault: {
    id: 'themeDefault',
    description: 'Default theme',
    defaultMessage: 'Default',
  },
  themeFelt: {
    id: 'themeFelt',
    description: 'Project Felt theme',
    defaultMessage: 'Project Felt',
  },
  colorScheme: {
    id: 'colorScheme',
    description: 'Color scheme',
    defaultMessage: 'Color scheme',
  },
  colorSchemeSystem: {
    id: 'colorSchemeSystem',
    description: 'System color scheme',
    defaultMessage: 'System',
  },
  colorSchemeLight: {
    id: 'colorSchemeLight',
    description: 'Light color scheme',
    defaultMessage: 'Light',
  },
  colorSchemeDark: {
    id: 'colorSchemeDark',
    description: 'Dark color scheme',
    defaultMessage: 'Dark',
  },
  degradedStateBannerPrefix: {
    id: 'degradedStateBannerPrefix',
    description: 'First part of degraded state banner message',
    defaultMessage: 'Core functionality is available, but some services are degraded:',
  },
  degradedStateBannerSuffix: {
    id: 'degradedStateBannerSuffix',
    description: 'Last part of degraded state banner message',
    defaultMessage: 'Try again later.',
  },
  degradedServiceUserPersonalization: {
    id: 'degradedServiceUserPersonalization',
    description: 'Label for user personalization service',
    defaultMessage: 'User Preferences',
  },
  degradedServiceEntitlements: {
    id: 'degradedServiceEntitlements',
    description: 'Label for entitlements service',
    defaultMessage: 'Entitlements',
  },
  degradedServiceConfigFromCache: {
    id: 'degradedServiceConfigFromCache',
    description: 'Label for navigation configuration service',
    defaultMessage: 'Navigation Configuration',
  },
  degradedServiceFeatureFlags: {
    id: 'degradedServiceFeatureFlags',
    description: 'Label for feature flags service',
    defaultMessage: 'Feature Flags',
  },
  degradedServiceNavigation: {
    id: 'degradedServiceNavigation',
    description: 'Combined label for degraded bundle navigation and service catalog visibility or loading',
    defaultMessage: 'Navigation',
  },
});
