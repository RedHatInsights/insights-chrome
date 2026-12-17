import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { Bullseye } from '@patternfly/react-core/dist/dynamic/layouts/Bullseye';
import { Gallery } from '@patternfly/react-core/dist/dynamic/layouts/Gallery';
import { Icon } from '@patternfly/react-core/dist/dynamic/components/Icon';
import { Masthead } from '@patternfly/react-core/dist/dynamic/components/Masthead';
import { Page, PageGroup, PageSection } from '@patternfly/react-core/dist/dynamic/components/Page';
import { SearchInput } from '@patternfly/react-core/dist/dynamic/components/SearchInput';
import { Spinner } from '@patternfly/react-core/dist/dynamic/components/Spinner';
import { Content } from '@patternfly/react-core/dist/dynamic/components/Content';
import { Title } from '@patternfly/react-core/dist/dynamic/components/Title';
import { Alert, AlertVariant } from '@patternfly/react-core/dist/dynamic/components/Alert';
import FilterIcon from '@patternfly/react-icons/dist/dynamic/icons/filter-icon';
import StarIcon from '@patternfly/react-icons/dist/dynamic/icons/star-icon';
import { Header } from '../components/Header/Header';
import RedirectBanner from '../components/Stratosphere/RedirectBanner';
import AllServicesSection from '../components/AllServices/AllServicesSection';
import './AllServices.scss';
import useAllServices from '../hooks/useAllServices';
import Messages from '../locales/Messages';
import { updateDocumentTitle } from '../utils/common';
import { useFlag } from '@unleash/proxy-client-react';
import AllServicesBundle from '../components/AllServices/AllServicesBundle';
import { BundleNavigation } from '../@types/types';
import filterNavItemsByTitle from '../utils/filterNavItemsByTitle';
import { useVisibleBundles } from '../state/atoms/visibleBundlesAtom';
import { Button } from '@patternfly/react-core/dist/dynamic/components/Button';
import { EmptyState } from '@patternfly/react-core/dist/dynamic/components/EmptyState';
import { EmptyStateActions } from '@patternfly/react-core/dist/dynamic/components/EmptyState';
import { EmptyStateBody } from '@patternfly/react-core/dist/dynamic/components/EmptyState';
import { EmptyStateFooter } from '@patternfly/react-core/dist/dynamic/components/EmptyState';
import SearchIcon from '@patternfly/react-icons/dist/esm/icons/search-icon';
import { useAtom } from 'jotai';
import { notificationDrawerExpandedAtom } from '../state/atoms/notificationDrawerAtom';
import DrawerPanel from '../components/NotificationsDrawer/DrawerPanelContent';

const availableBundles = ['openshift', 'insights', 'ansible', 'settings', 'iam', 'subscriptions'];

const otherServicesLinks = [
  { id: 'redHatAiCatalog', title: Messages.redHatAiCatalog, href: 'https://catalog.redhat.com/en/ai', isExternal: true },
  { id: 'redhatProductTrials', title: Messages.redHatProductTrials, href: 'https://www.redhat.com/en/products/trials', isExternal: true },
  {
    id: 'trustedArtifactSigner',
    title: Messages.trustedArtifactSigner,
    href: 'https://developers.redhat.com/learn/install-sign-verify-using-red-hat-trusted-artifact-signer',
    isExternal: true,
  },
  { id: 'trustedAnalyzer', title: Messages.trustedProfileAnalyzer, href: 'https://trust.rhcloud.com', isExternal: true },
];

export type AllServicesProps = {
  Footer?: React.ReactNode;
};

const AllServices = ({ Footer }: AllServicesProps) => {
  const drawerPanelRef = useRef<HTMLDivElement>(null);
  const [bundles, setBundles] = useState<BundleNavigation[]>([]);
  const [originalBundles, setOriginalBundles] = useState<BundleNavigation[]>([]);
  const enableAllServicesRedesign = useFlag('platform.chrome.allservices.redesign');
  const { linkSections, error, ready, filterValue, setFilterValue } = useAllServices();
  const intl = useIntl();
  const title = intl.formatMessage(Messages.allServicesTitle);
  updateDocumentTitle(title, true);

  const [isNotificationsDrawerExpanded, setIsNotificationsDrawerExpanded] = useAtom(notificationDrawerExpandedAtom);

  const focusDrawer = () => {
    if (drawerPanelRef.current === null) {
      return;
    }
    const tabbableElement = drawerPanelRef.current?.querySelector('[aria-label="Close"], a, button') as HTMLAnchorElement | HTMLButtonElement;
    if (tabbableElement) {
      tabbableElement.focus();
    }
  };

  const toggleDrawer = () => {
    setIsNotificationsDrawerExpanded((prev) => !prev);
  };

  const isNotificationsEnabled = useFlag('platform.chrome.notifications-drawer');
  const isHelpPanelEnabled = useFlag('platform.chrome.help-panel');
  const isDrawerEnabled = isNotificationsEnabled || isHelpPanelEnabled;
  const visibleBundles = useVisibleBundles();

  useEffect(() => {
    if (isNotificationsDrawerExpanded && drawerPanelRef.current !== null) {
      focusDrawer();
    }
  }, [isNotificationsDrawerExpanded]);

  useEffect(() => {
    if (enableAllServicesRedesign && visibleBundles.length > 0) {
      const otherServicesBundle: BundleNavigation = {
        id: 'otherServices',
        title: intl.formatMessage(Messages.otherServicesTitle),
        navItems: otherServicesLinks.map((link) => ({ ...link, title: intl.formatMessage(link.title), ouiaId: link.title.defaultMessage })),
      };
      const filteredBundles = visibleBundles.filter(({ id }) => availableBundles.includes(id));
      const withOthers = filteredBundles.concat(otherServicesBundle);
      setOriginalBundles(withOthers);
      setBundles(withOthers);
    }
  }, [enableAllServicesRedesign, visibleBundles, intl]);

  useEffect(() => {
    if (!filterValue) {
      setBundles(originalBundles);
    } else {
      const filtered = originalBundles
        .map((bundle) => {
          const filteredNavItems = filterNavItemsByTitle(bundle.navItems, filterValue);
          return filteredNavItems.length > 0 ? { ...bundle, navItems: filteredNavItems } : null;
        })
        .filter((bundle): bundle is BundleNavigation => bundle !== null);
      setBundles(filtered);
    }
  }, [filterValue, originalBundles]);

  const sections = linkSections;

  return (
    <div id="chrome-app-render-root">
      <Page
        className="chr-c-all-services"
        onPageResize={null} // required to disable PF resize observer that causes re-rendring issue
        masthead={
          <Masthead className="chr-c-masthead" display={{ sm: 'stack', '2xl': 'inline' }}>
            <Header breadcrumbsProps={{ hideNav: true }} />
          </Masthead>
        }
        {...(isDrawerEnabled && {
          onNotificationDrawerExpand: focusDrawer,
          notificationDrawer: <DrawerPanel ref={drawerPanelRef} toggleDrawer={toggleDrawer} />,
          isNotificationDrawerExpanded: isNotificationsDrawerExpanded,
        })}
      >
        <RedirectBanner />
        {error && <Alert variant={AlertVariant.warning} title={intl.formatMessage(Messages.allServicesLoadError)} isInline />}
        {!ready ? (
          <Bullseye>
            <Spinner size="xl" />
          </Bullseye>
        ) : (
          <Fragment>
            <PageGroup stickyOnBreakpoint={{ default: 'top' }}>
              <PageSection hasBodyWrapper={false} className="pf-v6-u-px-xl-on-md">
                <Title headingLevel="h2">{title}</Title>
                <Content>
                  <Content component="p">
                    {intl.formatMessage(Messages.allServicesFavoriteInstructions, {
                      StarIcon: () => (
                        <Icon status="warning" size="md" isInline>
                          <StarIcon />
                        </Icon>
                      ),
                    })}
                  </Content>
                </Content>
                <span className="pf-v6-u-display-inline-flex pf-v6-u-pl-sm pf-v6-u-ml-xs">
                  <Icon className="chr-c-icon-filter">
                    <FilterIcon />
                  </Icon>
                  <SearchInput
                    className="chr-c-all-services-filter"
                    data-ouia-component-id="app-filter-search"
                    placeholder={intl.formatMessage(Messages.findAppOrService)}
                    value={filterValue}
                    onChange={(_e, val) => setFilterValue(val)}
                    onClear={(e) => {
                      setFilterValue('');
                      e.stopPropagation();
                    }}
                  />
                </span>
              </PageSection>
            </PageGroup>
            <PageSection hasBodyWrapper={false} padding={{ default: 'noPadding', md: 'padding', lg: 'padding' }} className="pf-v6-u-pt-lg">
              <Gallery className="pf-v6-u-display-block" hasGutter>
                {enableAllServicesRedesign
                  ? bundles.map((bundle) => <AllServicesBundle key={bundle.id} {...bundle} />)
                  : sections.map((section, index) => <AllServicesSection key={index} {...section} />)}
              </Gallery>
              {(enableAllServicesRedesign ? bundles.length === 0 : sections.length === 0) && filterValue.length !== 0 && (
                <Bullseye>
                  <EmptyState titleText={intl.formatMessage(Messages.noResultsFound)} headingLevel="h4" icon={SearchIcon}>
                    <EmptyStateBody>{intl.formatMessage(Messages.allServicesNoMatch)}</EmptyStateBody>
                    <EmptyStateFooter>
                      <EmptyStateActions>
                        <Button
                          variant="link"
                          onClick={(e) => {
                            e.preventDefault();
                            setFilterValue('');
                          }}
                        >
                          {intl.formatMessage(Messages.allServicesClearFilters)}
                        </Button>
                      </EmptyStateActions>
                    </EmptyStateFooter>
                  </EmptyState>
                </Bullseye>
              )}
            </PageSection>
          </Fragment>
        )}
        {Footer}
      </Page>
    </div>
  );
};

export default AllServices;
