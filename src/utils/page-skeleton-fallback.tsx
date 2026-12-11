import type { CSSProperties } from 'react';
import { useIntl } from 'react-intl';
import { Card, CardBody } from '@patternfly/react-core/dist/dynamic/components/Card';
import { Skeleton } from '@patternfly/react-core/dist/dynamic/components/Skeleton';

import messages from '../locales/Messages';
import './page-skeleton-fallback.scss';

const DEFAULT_COLUMNS = ['1fr', '1fr', '1fr', '1fr', '1fr'];

export type PageSkeletonFallbackProps = {
  rows?: number;
  /** CSS grid track sizes, one entry per table column. */
  columns?: string[];
  /** Reserve the horizontal subnav band (matches the console subnav height). */
  subnav?: boolean;
  breadcrumbs?: boolean;
  /** Minimum height of the header block (title, description, action). */
  headerHeight?: number;
  /** Vertical padding inside the header block (defaults to the console's 16px). */
  headerPadding?: number;
  /** Horizontal padding inside the header block (defaults to the console's 24px). */
  headerPaddingInline?: number;
  /** Space between the header block and the content card. */
  cardGap?: number;
  /** Render the content card with the glass surface (borderless). */
  cardIsGlass?: boolean;
  /** Height of each skeleton body row. */
  rowHeight?: number;
  /** Height of the skeleton header row. */
  headerRowHeight?: number;
};

/**
 * Generic page-shaped loading skeleton for app routes: an optional subnav and
 * breadcrumb placeholder, a title/description/action header, and a table card.
 * Bundles opt in through `app-loading-fallbacks` and can pass their own
 * dimensions so the hand-off to the app's own skeleton is seamless.
 */
const PageSkeletonFallback = ({
  rows = 6,
  columns = DEFAULT_COLUMNS,
  subnav = false,
  breadcrumbs = false,
  headerHeight,
  headerPadding,
  headerPaddingInline,
  cardGap,
  cardIsGlass = false,
  rowHeight,
  headerRowHeight,
}: PageSkeletonFallbackProps) => {
  const intl = useIntl();
  const loadingLabel = intl.formatMessage(messages.loadingPage);

  const style = {
    ...(headerHeight !== undefined && { '--chr-page-skeleton-header-height': `${headerHeight}px` }),
    ...(headerPadding !== undefined && { '--chr-page-skeleton-header-padding': `${headerPadding}px` }),
    ...(headerPaddingInline !== undefined && { '--chr-page-skeleton-header-padding-inline': `${headerPaddingInline}px` }),
    ...(cardGap !== undefined && { '--chr-page-skeleton-card-gap': `${cardGap}px` }),
    ...(rowHeight !== undefined && { '--chr-page-skeleton-row-height': `${rowHeight}px` }),
    ...(headerRowHeight !== undefined && { '--chr-page-skeleton-header-row-height': `${headerRowHeight}px` }),
  } as CSSProperties;

  return (
    <div className="chr-c-page-skeleton-fallback" style={style} role="status" aria-label={loadingLabel} data-ouia-component-id="app-loading-skeleton">
      {subnav && (
        <div className="chr-c-page-skeleton-fallback__subnav">
          <Skeleton width="110px" height="16px" />
          <Skeleton width="62px" height="16px" />
          <Skeleton width="72px" height="16px" />
          <Skeleton width="96px" height="16px" />
        </div>
      )}
      {breadcrumbs && (
        <div className="chr-c-page-skeleton-fallback__breadcrumbs">
          <Skeleton width="220px" height="16px" />
        </div>
      )}
      <div className="chr-c-page-skeleton-fallback__header">
        <Skeleton width="240px" height="36px" screenreaderText={loadingLabel} />
        <Skeleton className="chr-c-page-skeleton-fallback__description" width="228px" height="24px" />
        <Skeleton className="chr-c-page-skeleton-fallback__description" width="158px" height="24px" />
        <Skeleton className="chr-c-page-skeleton-fallback__action" width="150px" height="37px" />
      </div>
      <Card className="chr-c-page-skeleton-fallback__card" isGlass={cardIsGlass}>
        <CardBody className="chr-c-page-skeleton-fallback__card-body">
          <div className="chr-c-page-skeleton-fallback__table">
            <div className="chr-c-page-skeleton-fallback__row chr-c-page-skeleton-fallback__row--header" style={{ gridTemplateColumns: columns.join(' ') }}>
              {columns.map((_track, column) => (
                <div key={column} className="chr-c-page-skeleton-fallback__cell">
                  <Skeleton width="100%" height="18px" />
                </div>
              ))}
            </div>
            {Array.from({ length: rows }, (_, row) => (
              <div key={row} className="chr-c-page-skeleton-fallback__row" style={{ gridTemplateColumns: columns.join(' ') }}>
                {columns.map((_track, column) => (
                  <div key={column} className="chr-c-page-skeleton-fallback__cell">
                    <Skeleton width="100%" height="21px" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default PageSkeletonFallback;
