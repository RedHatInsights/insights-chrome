import type { AppConfig } from './types';
import { LIGHTWELL_BUNDLE_ID } from '../utils/common';
import PageSkeletonFallback from '../utils/page-skeleton-fallback';

/**
 * Page skeleton dimensions matching the Lightwell repositories layout, so the
 * hand-off between the shell fallback and the app's own skeleton is seamless.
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

const lightwellConfig: AppConfig = {
  bundleId: LIGHTWELL_BUNDLE_ID,
  loading: {
    shell: <PageSkeletonFallback subnav breadcrumbs {...LIGHTWELL_PAGE_SKELETON} />,
    content: <PageSkeletonFallback {...LIGHTWELL_PAGE_SKELETON} />,
  },
  page: {
    isPlain: true,
    className: 'chr-c-page--lightwell',
  },
};

export default lightwellConfig;
