import { ServiceTileProps } from '../components/FavoriteServices/ServiceTile';
import useAllServices from './useAllServices';
import { useMemo } from 'react';
import { useIntl } from 'react-intl';
import messages from '../locales/Messages';
import { extractNavItemGroups } from '../utils/fetchNavigationFiles';
import { BundleNavigation, NavItem, Navigation } from '../@types/types';
import { LIGHTWELL_PATH, findNavLeafPath } from '../utils/common';
import useFavoritePagesWrapper from './useFavoritePagesWrapper';
import { isAllServicesLink } from '../components/AllServices/allServicesLinks';
import useAllLinks from './useAllLinks';
import { useVisibleBundles } from '../state/atoms/visibleBundlesAtom';

const useFavoritedServices = () => {
  const intl = useIntl();
  const { favoritePages } = useFavoritePagesWrapper();
  const { availableSections } = useAllServices();
  const allLinks = useAllLinks();
  const bundles = useVisibleBundles();

  const fakeBundle: NavItem[] = useMemo(() => {
    // escape early if we have no services
    if (availableSections.length === 0) {
      return [];
    }

    // map services links to nav links
    return availableSections.reduce<NavItem[]>((acc, curr) => {
      const fakeNavItems: NavItem[] = curr.links.filter(isAllServicesLink);
      // no need to recreate the reduce array
      acc.push(...fakeNavItems);
      return acc;
    }, []);
  }, [availableSections]);

  const linksWithFragments = useMemo(() => {
    const internalLinks = [...allLinks];
    // push items with unique hrefs from our fake bundle for leaf creation
    fakeBundle.forEach((item) => {
      if (!internalLinks.some((link) => link.href === item.href)) {
        internalLinks.push(item);
      }
    });
    // Lightwell is a standalone layout with its own route, not part of
    // navigation bundles or service tiles. Inject it so /lightwell
    // favorites can be matched against the link catalog.
    if (!internalLinks.some((link) => link.href === LIGHTWELL_PATH)) {
      internalLinks.push({ href: LIGHTWELL_PATH, title: intl.formatMessage(messages.lightwellProductName) });
    }
    return internalLinks.map((link) => {
      let linkLeaf: ReturnType<typeof findNavLeafPath> | undefined;
      // use every to exit early if match was found
      ([...bundles, fakeBundle || []] as (BundleNavigation | NavItem[])[]).every((bundle) => {
        const leaf = findNavLeafPath(extractNavItemGroups(bundle as Navigation), (item) => item?.href === link.href);
        if (leaf.activeItem) {
          linkLeaf = leaf;
          return false;
        }
        return true;
      });
      return {
        ...link,
        linkLeaf,
      };
    });
  }, [allLinks, bundles, fakeBundle, intl]);

  // extract human friendly data from the all services data set
  const favoriteServices = favoritePages.reduce<ServiceTileProps[]>((acc, curr) => {
    const service = linksWithFragments.find((service) => !service.isExternal && service.href?.startsWith(curr.pathname));
    // only pick favorite link if it is favorite and application exists in our all services registry

    if (curr.favorite && service) {
      // construct title from fragments
      const title = [...(service.linkLeaf?.navItems || []).map(({ title }) => title || ''), service.title].join(' | ');
      return [
        ...acc,
        {
          name: title,
          pathname: curr.pathname,
          description: service.description,
          icon: service.icon,
        },
      ];
    }

    return acc;
  }, []);
  return favoriteServices;
};

export default useFavoritedServices;
