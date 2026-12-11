import type { AppConfig } from './types';
import { LIGHTWELL_BUNDLE_ID, LIGHTWELL_PATH } from '../utils/common';
import LightwellNavSkeleton from '../components/Navigation/LightwellNavSkeleton';
import LoadingFallback from '../utils/loading-fallback';
import PageSkeletonFallback from '../utils/page-skeleton-fallback';

/**
 * Page skeleton dimensions matching the Lightwell repositories layout, so the
 * hand-off between the shell fallback and the app's own skeleton is seamless.
 * Only used for the repositories route; other routes keep the generic spinner.
 */
const LIGHTWELL_PAGE_SKELETON = {
  columns: ['minmax(0, 1fr)', '15%', '15%', '10%', '10%'],
  headerHeight: 305,
  headerPadding: 64,
  headerPaddingInline: 64,
  cardGap: 24,
  cardIsGlass: true,
  rowHeight: 104,
  headerRowHeight: 51,
};

const isRepositoriesRoute = (pathname: string) => pathname.replace(/\/+$/, '') === LIGHTWELL_PATH;

const lightwellConfig: AppConfig = {
  bundleId: LIGHTWELL_BUNDLE_ID,
  loading: {
    shell: (
      <>
        <LightwellNavSkeleton />
        <PageSkeletonFallback breadcrumbs {...LIGHTWELL_PAGE_SKELETON} />
      </>
    ),
    content: (pathname: string) => (isRepositoriesRoute(pathname) ? <PageSkeletonFallback {...LIGHTWELL_PAGE_SKELETON} /> : LoadingFallback),
    // The app owns the page skeleton; the config above stays as the fallback for
    // older app deployments and while the module chunk loads.
    contentModule: { scope: 'lightwellExperience', module: './LoadingFallback' },
  },
  page: {
    isPlain: true,
    className: 'chr-c-page--lightwell',
  },
};

export default lightwellConfig;
