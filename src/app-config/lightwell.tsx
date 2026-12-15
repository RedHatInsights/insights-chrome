import type { AppConfig } from './types';
import { LIGHTWELL_BUNDLE_ID } from '../utils/common';

/** Chrome only needs Lightwell's page surface; loading is generic. */
const lightwellConfig: AppConfig = {
  bundleId: LIGHTWELL_BUNDLE_ID,
  page: {
    isPlain: true,
    className: 'chr-c-page--lightwell',
  },
};

export default lightwellConfig;
