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
    description: 'Product name. Shown as a section heading and link in the All Services sidebar, and as the masthead link to Lightwell home.',
    defaultMessage: 'Lightwell',
  },
  servicesCategoryWithLink: {
    id: 'servicesCategoryWithLink',
    description:
      'Heading in the All Services sidebar with an adjacent link to the full services directory. Keep the {allServicesLink} placeholder where the link should appear.',
    defaultMessage: 'Services {allServicesLink}',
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
    description: 'Body of the Preview info modal. Keep the {lifecycleLink} placeholder where the link to the console lifecycle policy should appear.',
    defaultMessage: 'You can enable Preview mode to try out upcoming features that are in technology preview. {lifecycleLink}.',
  },
  previewLifecycleLinkText: {
    id: 'previewLifecycleLinkText',
    description: 'Link text to the console lifecycle policy in the Preview info modal.',
    defaultMessage: 'Learn more',
  },
  returnToProductionInstruction: {
    id: 'returnToProductionInstruction',
    description: 'Instruction in the Preview mode banner for returning to production. Shown on wider screens.',
    defaultMessage: 'To return to production, turn off Preview mode',
  },
  turnOnPreviewInstruction: {
    id: 'turnOnPreviewInstruction',
    description: 'Instruction in the production mode banner for enabling Preview mode. Shown on wider screens.',
    defaultMessage: 'To see new pre-production features, turn on Preview mode',
  },
  previewModeBanner: {
    id: 'previewModeBanner',
    description: 'Switch label when Preview mode is on. {wideScreenInstruction} is shown only on wider screens.',
    defaultMessage: "You're in Hybrid Cloud Console Preview mode. {wideScreenInstruction}",
  },
  productionModeBanner: {
    id: 'productionModeBanner',
    description: 'Switch label when production mode is on. {wideScreenInstruction} is shown only on wider screens.',
    defaultMessage: "You're in Hybrid Cloud Console production mode. {wideScreenInstruction}",
  },
  previewToggle: {
    id: 'previewToggle',
    description: 'Accessible name for the banner switch that turns Preview mode on or off.',
    defaultMessage: 'preview-toggle',
  },
  previewSettingsHint: {
    id: 'previewSettingsHint',
    description: 'Help text under the option to hide the Preview banner. {cogIcon} inserts the Settings gear icon.',
    defaultMessage: 'You can enable "Preview" from the Settings menu {cogIcon} at any time.',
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
    description: 'Alert explaining how to add more favorites. {allServicesLink} links to the full services directory.',
    defaultMessage: 'Get quick access to your favorite services. To add more services to your favorites, {allServicesLink}',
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
    description: 'Feedback submission error with an inline link to Red Hat support. {supportLink} is the link.',
    defaultMessage: 'There was a problem processing the request. Try reloading the page. If the problem persists, contact {supportLink}.',
  },
  problemProcessingRequestWithSupportAndStatusLinks: {
    id: 'problemProcessingRequestWithSupportAndStatusLinks',
    description: 'Error page instructions with inline links to support and service status. {supportLink} and {statusLink} are the corresponding links.',
    defaultMessage:
      'There was a problem processing the request. Try reloading the page. If the problem persists, contact {supportLink} or check our {statusLink} for known outages.',
  },
  statusPage: {
    id: 'statusPage',
    description: 'Status page',
    defaultMessage: 'Status page',
  },
  redHatSupportLinkText: {
    id: 'redHatSupportLinkText',
    description: 'Link text to Red Hat support in request error messages.',
    defaultMessage: 'Red Hat support',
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
    description: 'Link or button that opens a support case.',
    defaultMessage: 'Open a support case',
  },
  researchTeamLinkText: {
    id: 'researchTeamLinkText',
    description: 'Link text to the User Research Team in feedback instructions.',
    defaultMessage: 'User Research Team',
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
  permissionErrorDescriptionWithMuaLink: {
    id: 'permissionErrorDescriptionWithMuaLink',
    description: 'Guidance on the permission-denied page. {muaLink} links to the My Access page.',
    defaultMessage: 'Contact your organization administrator(s) for more information or visit {muaLink} to learn more about your permissions.',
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
    description:
      'Complete help text in the tags popover. {satelliteLink} links to imported tags and {clientConfigurationGuideLink} links to the configuration guide.',
    defaultMessage:
      'Tagging can be used to classify further and organize your hosts shown within the Insights inventory. If connected to a Satellite, tags from that Satellite can be {satelliteLink}. Additionally, you can define your own tags via the Insights-Client configuration. Please see our {clientConfigurationGuideLink} for more details. Please note that Workload tags are automatically added by the Insights service.',
  },
  importedTagsLinkText: {
    id: 'importedTagsLinkText',
    description: 'Link text for tags imported from Satellite in the global filter help.',
    defaultMessage: 'imported',
  },
  clientConfigurationGuideLinkText: {
    id: 'clientConfigurationGuideLinkText',
    description: 'Link text to the Client Configuration Guide in the global filter help.',
    defaultMessage: 'Client Configuration Guide',
  },
  reportABug: {
    id: 'reportABug',
    description: 'Report a bug',
    defaultMessage: 'Report a bug',
  },
  describeReportBugWithSupportCaseLink: {
    id: 'describeReportBugWithSupportCaseLink',
    description: 'Bug report instructions with an inline link to open a support case. {supportCaseLink} is the link.',
    defaultMessage:
      'Describe the bug you encountered. Include where it is located and what action caused it. If this issue is urgent or blocking your workflow, {supportCaseLink}.',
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
    description: 'Research opportunity description with an inline link to the User Research Team. {researchTeamLink} is the link.',
    defaultMessage:
      'By participating in feedback sessions, usability tests, and interviews with our {researchTeamLink}, your feedback will directly influence the future of Red Hat’s products. Opt in below to hear about future research opportunities via email.',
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
  togglePrimaryNavigation: {
    id: 'togglePrimaryNavigation',
    description: 'Accessible label on the logged-out masthead button displayed as Log in.',
    defaultMessage: 'Toggle primary navigation',
  },
  globalNavigationToggle: {
    id: 'globalNavigationToggle',
    description: 'Accessible label for the masthead button that opens or closes the global navigation sidebar.',
    defaultMessage: 'Global navigation',
  },
  goToInternalTools: {
    id: 'goToInternalTools',
    description: 'Accessible label for the icon link to the Red Hat employee tools in the masthead.',
    defaultMessage: 'Go to internal tools',
  },
  settingsTooltip: {
    id: 'settingsTooltip',
    description: 'Tooltip shown over the gear button in the console masthead.',
    defaultMessage: 'Settings',
  },
  settingsMenuLabel: {
    id: 'settingsMenuLabel',
    description: 'Accessible label for the gear button that opens the console settings menu.',
    defaultMessage: 'Settings menu',
  },
  workspacesModelAvailable: {
    id: 'workspacesModelAvailable',
    description: 'Badge next to the masthead link to access management when the organization can use the Workspaces access model.',
    defaultMessage: 'Workspaces model available',
  },
  aiExperienceIconAlt: {
    id: 'aiExperienceIconAlt',
    description: 'Alternative text for the AI Experience icon used on the Help button in Preview.',
    defaultMessage: 'AI Experience',
  },
  toggleHelpPanel: {
    id: 'toggleHelpPanel',
    description: 'Accessible label for the masthead button that opens or closes the help panel.',
    defaultMessage: 'Toggle help panel',
  },
  headerHelp: {
    id: 'headerHelp',
    description: 'Label for the Help tool in the masthead, shown as button text or as a tooltip on the legacy icon.',
    defaultMessage: 'Help',
  },
  helpMenuLabel: {
    id: 'helpMenuLabel',
    description: 'Accessible label for the question mark button that opens the legacy help menu.',
    defaultMessage: 'Help menu',
  },
  headerMoreOptions: {
    id: 'headerMoreOptions',
    description: 'Tooltip over the masthead overflow menu that appears on small screens.',
    defaultMessage: 'More options',
  },
  userAvatarAlt: {
    id: 'userAvatarAlt',
    description: 'Alternative text for the signed-in user’s avatar in the masthead.',
    defaultMessage: 'User Avatar',
  },
  userMenuOverflowActions: {
    id: 'userMenuOverflowActions',
    description: 'Accessible label for the dropdown that contains account and overflow actions.',
    defaultMessage: 'Overflow actions',
  },
  previewServiceTooltip: {
    id: 'previewServiceTooltip',
    description: 'Tooltip on the flask icon next to a Preview service in the sidebar.',
    defaultMessage: 'This service is a Preview.',
  },
  lightwellNavigationLabel: {
    id: 'lightwellNavigationLabel',
    description: 'Accessible landmark name for the horizontal navigation within Lightwell, a product name.',
    defaultMessage: 'Lightwell navigation',
  },
  insightsGlobalNavigation: {
    id: 'insightsGlobalNavigation',
    description: 'Accessible landmark name for the Insights sidebar, including its loading state.',
    defaultMessage: 'Insights Global Navigation',
  },
  quickstartsNavigationTitle: {
    id: 'quickstartsNavigationTitle',
    description: 'Sidebar link to the step-by-step Quickstarts catalog for the current console bundle.',
    defaultMessage: 'Quickstarts',
  },
  entitlementLearnMore: {
    id: 'entitlementLearnMore',
    description: 'Secondary action in the missing entitlement modal for learning about the service.',
    defaultMessage: 'Learn more',
  },
  contactOrgAdminWithAssistant: {
    id: 'contactOrgAdminWithAssistant',
    description: 'Link-style button on the page-not-found screen that opens the Virtual Assistant to help contact an organization administrator.',
    defaultMessage: 'Contact your org admin with the Virtual Assistant.',
  },
  drawerContentLoadErrorTitle: {
    id: 'drawerContentLoadErrorTitle',
    description: 'Heading in the drawer fallback when a feature inside the drawer fails to load.',
    defaultMessage: 'Unable to load content',
  },
  drawerContentLoadErrorBody: {
    id: 'drawerContentLoadErrorBody',
    description: 'Explanation below the error heading when a drawer feature fails to load.',
    defaultMessage: 'This feature could not be loaded. Please try again later.',
  },
  openShiftCustomerSuccess: {
    id: 'openShiftCustomerSuccess',
    description: 'Tooltip and accessible label for the Rocket button that opens OpenShift Customer Success chat.',
    defaultMessage: 'Customer Success',
  },
  satelliteAllowlistAddTitle: {
    id: 'satelliteAllowlistAddTitle',
    description: 'Title of the Satellite dialog where administrators add allowed IP addresses or ranges.',
    defaultMessage: 'Add IP addresses to allowlist',
  },
  satelliteAllowlistAddInstructions: {
    id: 'satelliteAllowlistAddInstructions',
    description: 'Instructions above the IP address input in the Satellite allowlist add dialog.',
    defaultMessage: 'Before connecting to your satellite servers, Red Hat needs to add your IP address or range of IP addresses to an allowlist.',
  },
  satelliteAllowlistInvalidIp: {
    id: 'satelliteAllowlistInvalidIp',
    description: 'Validation error below the IP address input in the Satellite allowlist add dialog. CIDR is an IP range notation.',
    defaultMessage: 'Enter a valid IP address or CIDR notation IP range',
  },
  satelliteAllowlistSubmit: {
    id: 'satelliteAllowlistSubmit',
    description: 'Button that submits the IP addresses entered in the Satellite allowlist add dialog.',
    defaultMessage: 'Submit',
  },
  satelliteAllowlistRemoveTitle: {
    id: 'satelliteAllowlistRemoveTitle',
    description: 'Title of the confirmation dialog for removing IP addresses from the Satellite allowlist.',
    defaultMessage: 'Remove IP addresses from allowlist',
  },
  satelliteAllowlistRemoveInstructions: {
    id: 'satelliteAllowlistRemoveInstructions',
    description: 'Text above the list of IP addresses that will be removed if the administrator confirms.',
    defaultMessage: 'The following IP addresses will be removed from the allowlist',
  },
  satelliteAllowlistRemove: {
    id: 'satelliteAllowlistRemove',
    description: 'Action for removing an IP address from the Satellite allowlist, in the table and confirmation dialog.',
    defaultMessage: 'Remove',
  },
  satelliteAllowlistEmptyTitle: {
    id: 'satelliteAllowlistEmptyTitle',
    description: 'Empty-state heading in the Satellite allowlist table when no IP addresses have been added.',
    defaultMessage: 'No IP addresses allowed',
  },
  satelliteAllowlistEmptyBody: {
    id: 'satelliteAllowlistEmptyBody',
    description: 'Explanation under the empty Satellite allowlist table heading.',
    defaultMessage: 'Before connecting to your satellite servers, Red Hat needs to add your IP address or range of IP addresses to an allow-list.',
  },
  satelliteIpAllowlist: {
    id: 'satelliteIpAllowlist',
    description: 'Section heading and table label for the list of approved Satellite server IP addresses.',
    defaultMessage: 'IP allowlist',
  },
  satelliteAllowlistAddButton: {
    id: 'satelliteAllowlistAddButton',
    description: 'Button below the Satellite allowlist table that opens the add IP address dialog.',
    defaultMessage: 'Add IP Addresses',
  },
  satelliteRegistrationsEmpty: {
    id: 'satelliteRegistrationsEmpty',
    description: 'Empty-state text when no Satellite server organizations are registered.',
    defaultMessage: 'There are no registrations',
  },
  satelliteRegistrationsTableLabel: {
    id: 'satelliteRegistrationsTableLabel',
    description: 'Accessible name of the table of Satellite organization registrations.',
    defaultMessage: 'Misc table',
  },
  emptySearchHelpWithAssistant: {
    id: 'emptySearchHelpWithAssistant',
    description: 'Advice when console search has no results and Virtual Assistant is available. {assistantButton} opens the assistant.',
    defaultMessage: 'Try searching Hybrid Cloud help or start a conversation with our {assistantButton}',
  },
  virtualAssistantLinkText: {
    id: 'virtualAssistantLinkText',
    description: 'Link-style button text that opens the Virtual Assistant from the search empty state.',
    defaultMessage: 'Virtual Assistant.',
  },
  noResultsFound: {
    id: 'noResultsFound',
    description: 'Empty-state heading when the console search or All Services filter has no matches.',
    defaultMessage: 'No results found',
  },
  emptySearchNoMatch: {
    id: 'emptySearchNoMatch',
    description: 'Text beneath the console search empty-state heading saying the query matched nothing.',
    defaultMessage: 'No results match your criteria.',
  },
  emptySearchHelp: {
    id: 'emptySearchHelp',
    description: 'Suggestion below the empty search result when there is no Virtual Assistant button.',
    defaultMessage: 'Try searching Hybrid Cloud help for more information.',
  },
  searchForServices: {
    id: 'searchForServices',
    description: 'Placeholder in the console masthead search field.',
    defaultMessage: 'Search for services',
  },
  expandableServiceSearchToggle: {
    id: 'expandableServiceSearchToggle',
    description: 'Accessible label for the button that expands the masthead search field.',
    defaultMessage: 'Expandable search input toggle',
  },
  searchExternalResources: {
    id: 'searchExternalResources',
    description: 'Heading for the external links group in the masthead search results.',
    defaultMessage: 'External resources',
  },
  marketplaceFooterCopyright: {
    id: 'marketplaceFooterCopyright',
    description: 'Copyright notice in the marketplace product selection footer. {year} is the four-digit current year.',
    defaultMessage: 'Copyright c {year} Red Hat, Inc.',
  },
  marketplacePrivacyStatement: {
    id: 'marketplacePrivacyStatement',
    description: 'Footer link to the Red Hat privacy policy on the marketplace product selection page.',
    defaultMessage: 'Privacy statement',
  },
  marketplaceTermsOfService: {
    id: 'marketplaceTermsOfService',
    description: 'Footer link to the Red Hat terms of use on the marketplace product selection page.',
    defaultMessage: 'Terms of service',
  },
  marketplacePoliciesAndGuidelines: {
    id: 'marketplacePoliciesAndGuidelines',
    description: 'Footer link to the full directory of Red Hat policies on the marketplace product selection page.',
    defaultMessage: 'All policies and guidelines',
  },
  marketplaceProductSelectionCongratulations: {
    id: 'marketplaceProductSelectionCongratulations',
    description: 'First, centered line of the account-connection success heading on the marketplace product selection page.',
    defaultMessage: 'Congratulations,',
  },
  marketplaceProductSelectionAccountsConnected: {
    id: 'marketplaceProductSelectionAccountsConnected',
    description: 'Second line of the product selection success heading, after Congratulations. {partner} is the marketplace name, such as AWS.',
    defaultMessage: 'your Red Hat and {partner} accounts are connected and you can now access Red Hat support resources',
  },
  marketplaceProductSelectionStart: {
    id: 'marketplaceProductSelectionStart',
    description: 'Introduction above the list of Red Hat product links on the marketplace product selection page.',
    defaultMessage: 'To get started using your Red Hat products, follow the links below',
  },
  marketplaceManageSubscriptions: {
    id: 'marketplaceManageSubscriptions',
    description: 'Help text below the marketplace product list. {subscriptionsLink} links to the subscriptions service.',
    defaultMessage: 'To manage or learn more about your Red Hat subscriptions, visit {subscriptionsLink}',
  },
  subscriptionsLinkText: {
    id: 'subscriptionsLinkText',
    description: 'Link text to the Red Hat subscriptions service in the marketplace product selection page.',
    defaultMessage: 'subscriptions.',
  },
  marketplaceBannerAccountsLinked: {
    id: 'marketplaceBannerAccountsLinked',
    description: 'Title of the success banner after a marketplace account is linked. {partner} is the marketplace name, such as AWS or Microsoft Azure.',
    defaultMessage: 'Congratulations, your Red Hat and {partner} accounts are linked',
  },
  marketplaceAzureSubscriptionSync: {
    id: 'marketplaceAzureSubscriptionSync',
    description: 'Body of the Microsoft Azure account-linking success banner, explaining the delay before subscriptions synchronize.',
    defaultMessage:
      'It may take up to two days for all subscription information between Red Hat and Microsoft to synchronize. If any subscription services are needed in the meantime, like technical support, simply note this in your request to receive the full benefit of your new subscription.',
  },
  marketplaceBannerSubscriptionWait: {
    id: 'marketplaceBannerSubscriptionWait',
    description: 'Body of the non-Azure account-linking success banner, explaining what to do when a purchased subscription is not yet available.',
    defaultMessage:
      'Welcome to the Red Hat Hybrid Cloud Console. If you cannot access production tools for a subscription that you have purchased, please wait 5 minutes and and confirm your subscription at subscription inventory.',
  },
  marketplaceBannerManageProduct: {
    id: 'marketplaceBannerManageProduct',
    description: 'Optional final sentence in the account-linking success banner. {product} is the name of the product on the current page.',
    defaultMessage: 'Here you can configure or manage {product}.',
  },
  marketplaceViewSubscriptionInventory: {
    id: 'marketplaceViewSubscriptionInventory',
    description: 'Link label below the text in the marketplace account-linking success banner.',
    defaultMessage: 'View subscription inventory',
  },
  loadingWorkspaceSelector: {
    id: 'loadingWorkspaceSelector',
    description: 'Screen-reader text for the placeholder shown while the workspace selector loads.',
    defaultMessage: 'Loading workspace selector',
  },
  allServicesLoadError: {
    id: 'allServicesLoadError',
    description: 'Fallback text replacing the All Services page when the service catalog cannot be loaded.',
    defaultMessage: 'Error',
  },
  allServicesTitle: {
    id: 'allServicesTitle',
    description: 'Heading at the top of the full console service catalog page.',
    defaultMessage: 'All Services',
  },
  allServicesFavoriteInstructions: {
    id: 'allServicesFavoriteInstructions',
    description: 'Introductory help on the All Services page. {starIcon} inserts the star icon.',
    defaultMessage:
      'Every service available on Hybrid Cloud Console appears below. Hover over a service and click the star ( {starIcon} ) to add it to your favorites.',
  },
  allServicesNoMatch: {
    id: 'allServicesNoMatch',
    description: 'Empty-state instructions when filters hide all items in the All Services catalog.',
    defaultMessage: 'No results match the filter criteria. Clear all filters and try again.',
  },
  allServicesClearFilters: {
    id: 'allServicesClearFilters',
    description: 'Button in the All Services empty state that resets catalog filters.',
    defaultMessage: 'Clear all filters',
  },
  favoritedServicesTitle: {
    id: 'favoritedServicesTitle',
    description: 'Heading above the console services the user has marked as favorites.',
    defaultMessage: 'Favorited Services',
  },
  satelliteRegistrationTokenTitle: {
    id: 'satelliteRegistrationTokenTitle',
    description: 'Heading of the Satellite card containing the user’s registration token.',
    defaultMessage: 'Your Registration Token',
  },
  satelliteRegistrationTokenInstructions: {
    id: 'satelliteRegistrationTokenInstructions',
    description: 'Explanation of the purpose and lifetime of the token in the Satellite registration token card.',
    defaultMessage: 'Use this token to register your Satellite server organization. Note: The token expires in 5 minutes.',
  },
  satelliteGenerateToken: {
    id: 'satelliteGenerateToken',
    description: 'Button in the Satellite registration card that requests a new registration token.',
    defaultMessage: 'Generate Token',
  },
  satelliteClipboardCopy: {
    id: 'satelliteClipboardCopy',
    description: 'Tooltip before copying a Satellite registration token or command to the clipboard.',
    defaultMessage: 'Copy',
  },
  satelliteClipboardCopied: {
    id: 'satelliteClipboardCopied',
    description: 'Confirmation tooltip after copying a Satellite registration token or command to the clipboard.',
    defaultMessage: 'Copied',
  },
  satelliteOrganizationRegistrationTitle: {
    id: 'satelliteOrganizationRegistrationTitle',
    description: 'Heading of the Satellite card containing organization registration steps.',
    defaultMessage: 'Satellite organization registration.',
  },
  satelliteOrganizationRegistrationInstructions: {
    id: 'satelliteOrganizationRegistrationInstructions',
    description: 'Introduction above the numbered steps for registering a Satellite server organization.',
    defaultMessage: 'Every Satellite server organization must be registered following the steps below.',
  },
  satelliteRegistrationAddNodes: {
    id: 'satelliteRegistrationAddNodes',
    description: 'Registration step directing the administrator to the IP allowlist farther down the Satellite page.',
    defaultMessage: 'Add nodes to the IP Allow list located below',
  },
  satelliteRegistrationCopyToken: {
    id: 'satelliteRegistrationCopyToken',
    description: 'Registration step directing the administrator to copy the token from the Satellite card above.',
    defaultMessage: 'Copy the registration token above',
  },
  satelliteRegistrationFindOrganizationId: {
    id: 'satelliteRegistrationFindOrganizationId',
    description: 'Registration step introducing the command to look up an organization ID on the Satellite server.',
    defaultMessage: 'Run the following command from your Satellite server to get the organization id you want to register',
  },
  satelliteRegistrationRunTask: {
    id: 'satelliteRegistrationRunTask',
    description:
      'Registration step explaining how to run the Satellite registration command. {organizationIdPlaceholder} is the literal command placeholder to replace.',
    defaultMessage:
      'Run the Hybrid Cloud registration task to register your Red Hat Satellite organization, replacing "{organizationIdPlaceholder}" with the organization id from Step 2. You will prompted to enter the token from Step 1.',
  },
  satelliteRegistrationsTitle: {
    id: 'satelliteRegistrationsTitle',
    description: 'Card heading above the list of registered Satellite server organizations.',
    defaultMessage: 'Registrations',
  },
  settingsExitPreview: {
    id: 'settingsExitPreview',
    description: 'Desktop Settings menu action that switches from Preview mode to production.',
    defaultMessage: 'Exit "Preview" mode',
  },
  settingsEnablePreview: {
    id: 'settingsEnablePreview',
    description: 'Desktop Settings menu action that turns on Preview mode.',
    defaultMessage: 'Enable "Preview" mode',
  },
  mobileStopUsingPreview: {
    id: 'mobileStopUsingPreview',
    description: 'Action in the narrow-screen masthead menu that switches back to production.',
    defaultMessage: 'Stop using the preview release',
  },
  mobileUsePreview: {
    id: 'mobileUsePreview',
    description: 'Action in the narrow-screen masthead menu that switches to the preview release.',
    defaultMessage: 'Use the preview release',
  },
  settingsIntegrations: {
    id: 'settingsIntegrations',
    description: 'Settings menu link to the console integrations page.',
    defaultMessage: 'Integrations',
  },
  settingsNotifications: {
    id: 'settingsNotifications',
    description: 'Settings menu link to the page for configuring notifications.',
    defaultMessage: 'Notifications',
  },
  settingsScheduler: {
    id: 'settingsScheduler',
    description: 'Settings menu item that opens or closes the Scheduler drawer.',
    defaultMessage: 'Scheduler',
  },
  settingsIdentityAndAccessManagement: {
    id: 'settingsIdentityAndAccessManagement',
    description: 'Group heading in the Settings menu for identity, authentication, and access links.',
    defaultMessage: 'Identity and Access Management',
  },
  settingsAccessManagement: {
    id: 'settingsAccessManagement',
    description: 'Settings menu link to access management for organization administrators using workspaces.',
    defaultMessage: 'Access management',
  },
  settingsUserAccess: {
    id: 'settingsUserAccess',
    description: 'Settings menu link to the original User Access administration page.',
    defaultMessage: 'User Access',
  },
  settingsIdentityProviderIntegration: {
    id: 'settingsIdentityProviderIntegration',
    description: 'Settings menu link to the page for configuring identity provider integration.',
    defaultMessage: 'Identity Provider Integration',
  },
  settingsAuthenticationFactors: {
    id: 'settingsAuthenticationFactors',
    description: 'Settings menu link to the page for configuring authentication factors.',
    defaultMessage: 'Authentication Factors',
  },
  settingsServiceAccounts: {
    id: 'settingsServiceAccounts',
    description: 'Settings menu link to the page for managing service accounts.',
    defaultMessage: 'Service Accounts',
  },
  lightwellLogoAlt: {
    id: 'lightwellLogoAlt',
    description: 'Alternative text for the Lightwell brand image in the masthead.',
    defaultMessage: 'Lightwell Logo',
  },
  redHatLogoAlt: {
    id: 'redHatLogoAlt',
    description: 'Alternative text for the Red Hat brand image in the masthead.',
    defaultMessage: 'Red Hat Logo',
  },
  navigationLoading: {
    id: 'navigationLoading',
    description: 'Accessible name of a placeholder link in the side navigation while navigation is loading.',
    defaultMessage: 'Loading...',
  },
  lightwellRepositories: {
    id: 'lightwellRepositories',
    description: 'Navigation tab for the Lightwell repository list.',
    defaultMessage: 'Repositories',
  },
  lightwellLens: {
    id: 'lightwellLens',
    description: 'Navigation tab named Lens in Lightwell.',
    defaultMessage: 'Lens',
  },
  lightwellBeacon: {
    id: 'lightwellBeacon',
    description: 'Navigation tab named Beacon in Lightwell.',
    defaultMessage: 'Beacon',
  },
  lightwellSubmissions: {
    id: 'lightwellSubmissions',
    description: 'Navigation tab for the Lightwell submissions list.',
    defaultMessage: 'Submissions',
  },
  searchFeedbackQuestion: {
    id: 'searchFeedbackQuestion',
    description: 'Question above the thumbs-up and thumbs-down controls under the search results.',
    defaultMessage: 'Are these results helpful?',
  },
  searchFeedbackThanks: {
    id: 'searchFeedbackThanks',
    description: 'Confirmation displayed after the user rates the search results.',
    defaultMessage: 'Thank you for your feedback!',
  },
  searchFeedbackError: {
    id: 'searchFeedbackError',
    description: 'Message above the search feedback controls when the rating cannot be submitted.',
    defaultMessage: 'Something went wrong. Please try again.',
  },
  satelliteIpBlockColumn: {
    id: 'satelliteIpBlockColumn',
    description: 'Column heading for an IP address or CIDR range in the Satellite IP allowlist.',
    defaultMessage: 'IP Block',
  },
  satelliteOrgIdColumn: {
    id: 'satelliteOrgIdColumn',
    description: 'Column heading for the organization identifier in the Satellite IP allowlist.',
    defaultMessage: 'Org ID',
  },
  satelliteCreatedAtColumn: {
    id: 'satelliteCreatedAtColumn',
    description: 'Column heading for when a Satellite registration or IP allowlist entry was created.',
    defaultMessage: 'Created At',
  },
  satelliteRegistrationNameColumn: {
    id: 'satelliteRegistrationNameColumn',
    description: 'Column heading for the display name of a Satellite registration.',
    defaultMessage: 'Name',
  },
  satelliteRegistrationActionColumn: {
    id: 'satelliteRegistrationActionColumn',
    description: 'Responsive column label for the per-row action in the Satellite registrations table.',
    defaultMessage: 'Single action',
  },
  satelliteUnregister: {
    id: 'satelliteUnregister',
    description: 'Button on a Satellite registration row that unregisters that Satellite system.',
    defaultMessage: 'unregister',
  },
  hybridCloudConsoleServiceName: {
    id: 'hybridCloudConsoleServiceName',
    description: 'Short product name shown as the service the user cannot access on a console authorization error page.',
    defaultMessage: 'Hybrid Cloud Console',
  },
  costManagementName: {
    id: 'costManagementName',
    description: 'Short name of the Cost Management service, used in service discovery and the entitlement dialog.',
    defaultMessage: 'Cost Management',
  },
  subscriptionsName: {
    id: 'subscriptionsName',
    description: 'Short name of the Subscriptions service, used in service discovery and the entitlement dialog.',
    defaultMessage: 'Subscriptions',
  },
  entitlementAnsibleProduct: {
    id: 'entitlementAnsibleProduct',
    description: 'Short name of the Ansible product, used in the missing entitlement dialog’s image alternative text.',
    defaultMessage: 'Ansible Automation',
  },
  entitlementAnsibleTitle: {
    id: 'entitlementAnsibleTitle',
    description: 'Heading of the missing entitlement dialog for Red Hat Ansible Automation Platform.',
    defaultMessage: 'Get started with Red Hat Ansible Automation Platform',
  },
  entitlementAnsibleBody: {
    id: 'entitlementAnsibleBody',
    description: 'Explanation of what Red Hat Ansible Automation Platform does, shown in its missing entitlement dialog.',
    defaultMessage:
      'Red Hat Ansible Automation Platform simplifies the development and operation of automation workloads across diverse hybrid environments using Ansible Automation Controller, certified and supported content collections, and the hosted services on cloud.redhat.com.',
  },
  entitlementInsightsProduct: {
    id: 'entitlementInsightsProduct',
    description: 'Short name of Red Hat Insights, used in the missing entitlement dialog’s image alternative text.',
    defaultMessage: 'Insights',
  },
  entitlementInsightsTitle: {
    id: 'entitlementInsightsTitle',
    description: 'Heading of the missing entitlement dialog for Red Hat Insights.',
    defaultMessage: 'Red Hat Insights is included with your Red Hat Enterprise Linux subscription.',
  },
  entitlementInsightsBody: {
    id: 'entitlementInsightsBody',
    description: 'Explanation and trial invitation in the Insights entitlement dialog. Each {paragraphBreak} placeholder separates two paragraphs.',
    defaultMessage:
      'Red Hat Insights for Red Hat Enterprise Linux simplifies how IT teams maintain and optimize a stable, secure, and performant operating environment.{paragraphBreak}This is done by visualizing subscription and resource utilization of RHEL, and using powerful rule-based analytical models to proactively identify and prioritize operational and security risks so teams can take action faster and easier.{paragraphBreak}Start your trial today.',
  },
  entitlementSubscriptionsBody: {
    id: 'entitlementSubscriptionsBody',
    description: 'Explanation and contact instructions in the Subscriptions entitlement dialog. The {paragraphBreak} placeholder separates the paragraphs.',
    defaultMessage:
      'Subscriptions enables you to understand your total subscription usage and capacity across your hybrid infrastructure over time.{paragraphBreak}If you are interested in trying Subscriptions, your Red Hat account team can help.',
  },
  entitlementCostManagementTitle: {
    id: 'entitlementCostManagementTitle',
    description: 'Heading of the missing entitlement dialog for the OpenShift Cost Management service.',
    defaultMessage: 'Cost Management for OpenShift',
  },
  entitlementCostManagementBody: {
    id: 'entitlementCostManagementBody',
    description: 'Explanation and access requirements in the Cost Management entitlement dialog.',
    defaultMessage:
      'Cost Management provides visibility and analysis for your OpenShift and cloud costs. To obtain access to Cost Management, become an OpenShift customer.',
  },
  entitlementTryIt: {
    id: 'entitlementTryIt',
    description: 'Button in the Ansible entitlement dialog that opens the external product trial page.',
    defaultMessage: 'Try it',
  },
  entitlementRequestTrial: {
    id: 'entitlementRequestTrial',
    description: 'Button in the Insights entitlement dialog that opens the Red Hat Enterprise Linux trial page.',
    defaultMessage: 'Request a trial',
  },
  entitlementContactUs: {
    id: 'entitlementContactUs',
    description: 'Button in the Subscriptions entitlement dialog that links to the Red Hat account team.',
    defaultMessage: 'Contact us',
  },
  entitlementNotNow: {
    id: 'entitlementNotNow',
    description: 'Button that dismisses the missing entitlement dialog without opening an external page.',
    defaultMessage: 'Not now',
  },
  entitlementLogoAlt: {
    id: 'entitlementLogoAlt',
    description: 'Alternative text for the product illustration in a missing entitlement dialog. {product} is the product name.',
    defaultMessage: '{product} logo',
  },
  marketplaceOsImageDescription: {
    id: 'marketplaceOsImageDescription',
    description: 'Description of the operating system image card on the marketplace setup completion page.',
    defaultMessage: 'You can create your own OS image to deploy to your cloud instance.',
  },
  marketplaceCreateOsImage: {
    id: 'marketplaceCreateOsImage',
    description: 'Link on the marketplace setup completion page for creating an operating system image.',
    defaultMessage: 'Create an OS image',
  },
  marketplaceClusterDescription: {
    id: 'marketplaceClusterDescription',
    description: 'Description of the cluster card on the marketplace setup completion page.',
    defaultMessage: 'You can create a cluster to deploy to your cloud instance.',
  },
  marketplaceCreateCluster: {
    id: 'marketplaceCreateCluster',
    description: 'Link on the marketplace setup completion page for creating an OpenShift cluster.',
    defaultMessage: 'Create a cluster',
  },
  marketplaceAnsibleDescription: {
    id: 'marketplaceAnsibleDescription',
    description: 'Description of the Ansible card on the marketplace setup completion page.',
    defaultMessage: 'Learn how to install and configure your Ansible infrastructure.',
  },
  marketplaceApplicationServicesDescription: {
    id: 'marketplaceApplicationServicesDescription',
    description: 'Description of the Application Services card on the marketplace setup completion page.',
    defaultMessage: 'Learn how to access your Application services.',
  },
  applicationServicesName: {
    id: 'applicationServicesName',
    description: 'Application Services product bundle name, used in navigation, Favorites, and the marketplace setup link.',
    defaultMessage: 'Application Services',
  },
  ansibleAutomationPlatformName: {
    id: 'ansibleAutomationPlatformName',
    description: 'Short Ansible product bundle name, used in navigation, Favorites, and the marketplace setup link.',
    defaultMessage: 'Ansible Automation Platform',
  },
  openShiftName: {
    id: 'openShiftName',
    description: 'Short product name of the OpenShift bundle for console navigation.',
    defaultMessage: 'OpenShift',
  },
  rhelName: {
    id: 'rhelName',
    description: 'Abbreviated name of the Red Hat Enterprise Linux bundle for console navigation.',
    defaultMessage: 'RHEL',
  },
  iamBundleName: {
    id: 'iamBundleName',
    description: 'Console navigation name of the bundle for identity and access management.',
    defaultMessage: 'Identity & Access Management',
  },
  quayName: {
    id: 'quayName',
    description: 'Product name of the Quay.io bundle for console navigation.',
    defaultMessage: 'Quay.io',
  },
  subscriptionServicesName: {
    id: 'subscriptionServicesName',
    description: 'Console navigation name of the Subscription Services bundle.',
    defaultMessage: 'Subscription Services',
  },
  documentationBundleName: {
    id: 'documentationBundleName',
    description: 'Console navigation name of the Documentation bundle.',
    defaultMessage: 'Documentation',
  },
  supportBundleName: {
    id: 'supportBundleName',
    description: 'Console navigation name of the Support bundle.',
    defaultMessage: 'Support',
  },
  tabTitle: {
    id: 'tabTitle',
    description: 'Browser tab title for a page. {page} is the breadcrumb title of the current page and {bundle} is the product area.',
    defaultMessage: '{page} | {bundle}',
  },
  tabTitleWithParent: {
    id: 'tabTitleWithParent',
    description: 'Browser tab title for a nested page. {page} is the current breadcrumb, {parent} is its immediate parent, and {bundle} is the product area.',
    defaultMessage: '{page} - {parent} | {bundle}',
  },
  otherServicesTitle: {
    id: 'otherServicesTitle',
    description: 'All Services directory section heading for services outside the main console product areas.',
    defaultMessage: 'Other Services',
  },
  redHatAiCatalog: {
    id: 'redHatAiCatalog',
    description: 'External link to the Red Hat AI Catalog in the Other Services section.',
    defaultMessage: 'Red Hat AI Catalog',
  },
  redHatProductTrials: {
    id: 'redHatProductTrials',
    description: 'External link to Red Hat’s product trial catalog in the Other Services section.',
    defaultMessage: 'Red Hat Product Trials',
  },
  trustedArtifactSigner: {
    id: 'trustedArtifactSigner',
    description: 'External product link to Trusted Artifact Signer in the Other Services section.',
    defaultMessage: 'Trusted Artifact Signer',
  },
  trustedProfileAnalyzer: {
    id: 'trustedProfileAnalyzer',
    description: 'External product link to Trusted Profile Analyzer in the Other Services section.',
    defaultMessage: 'Trusted Profile Analyzer',
  },
  globalFilterWorkloads: {
    id: 'globalFilterWorkloads',
    description: 'Heading above the selected workload chips in the global inventory filter.',
    defaultMessage: 'Workloads',
  },
  inventoryCriticalColumn: {
    id: 'inventoryCriticalColumn',
    description: 'Inventory column heading for the count of critical recommendations for a system.',
    defaultMessage: 'Critical',
  },
  inventoryImportantColumn: {
    id: 'inventoryImportantColumn',
    description: 'Inventory column heading for the count of important recommendations for a system.',
    defaultMessage: 'Important',
  },
  inventoryModerateColumn: {
    id: 'inventoryModerateColumn',
    description: 'Inventory column heading for the count of moderate recommendations for a system.',
    defaultMessage: 'Moderate',
  },
  inventoryLowColumn: {
    id: 'inventoryLowColumn',
    description: 'Inventory column heading for the count of low-severity recommendations for a system.',
    defaultMessage: 'Low',
  },
  inventoryRecommendationsColumn: {
    id: 'inventoryRecommendationsColumn',
    description: 'Inventory column heading for the total count of recommendations for a system.',
    defaultMessage: 'Recommendations',
  },
  inventoryInstallableAdvisoriesColumn: {
    id: 'inventoryInstallableAdvisoriesColumn',
    description: 'Inventory column heading for advisories that can be applied to a system.',
    defaultMessage: 'Installable advisories',
  },
  inventorySystemIdColumn: {
    id: 'inventorySystemIdColumn',
    description: 'Inventory column heading for the system identifier.',
    defaultMessage: 'System ID',
  },
  inventorySystemNameColumn: {
    id: 'inventorySystemNameColumn',
    description: 'Inventory column heading for the system display name.',
    defaultMessage: 'System Name',
  },
  inventoryTotalCvesColumn: {
    id: 'inventoryTotalCvesColumn',
    description: 'Inventory column heading for the total number of known CVEs affecting a system.',
    defaultMessage: 'Total CVEs',
  },
  inventoryHighSeverityCvesColumn: {
    id: 'inventoryHighSeverityCvesColumn',
    description: 'Inventory column heading for the counts of critical and high-severity CVEs affecting a system.',
    defaultMessage: 'High severity CVEs',
  },
  inventoryTagsColumn: {
    id: 'inventoryTagsColumn',
    description: 'Heading for the system tag count column in the inventory proof-of-concept table.',
    defaultMessage: 'Tags??',
  },
  inventoryOsColumn: {
    id: 'inventoryOsColumn',
    description: 'Short heading for the operating system column in the inventory table.',
    defaultMessage: 'OS',
  },
  inventoryLastCheckInColumn: {
    id: 'inventoryLastCheckInColumn',
    description: 'Inventory column heading for the date that the system last reported in.',
    defaultMessage: 'Last check-in',
  },
  inventoryUnknownRecommendations: {
    id: 'inventoryUnknownRecommendations',
    description: 'Inventory cell value when a recommendation count could not be determined.',
    defaultMessage: 'Unknown',
  },
  inventoryUnknownAdvisories: {
    id: 'inventoryUnknownAdvisories',
    description: 'Inventory cell value when the number of installable advisories could not be determined.',
    defaultMessage: 'unknown',
  },
  inventoryOsUnavailable: {
    id: 'inventoryOsUnavailable',
    description: 'Inventory cell value when the system did not report an operating system.',
    defaultMessage: 'Not available',
  },
  previewOnlyFeatureTitle: {
    id: 'previewOnlyFeatureTitle',
    description: 'Heading of the modal opened by a Preview-only navigation link. {feature} is the name of the link the user clicked.',
    defaultMessage: '{feature} is only available in our Preview Environment',
  },
  searchTopResults: {
    id: 'searchTopResults',
    description: 'Group heading above the best matching console pages in global search. {count} is the number of results shown in this group.',
    defaultMessage: 'Top {count, number} results',
  },
});
