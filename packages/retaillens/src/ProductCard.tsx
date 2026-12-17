import { useId, useRef, useState, type ReactNode } from 'react';
import { retailerLabel, type Product } from './types';
import { BrandMark } from './RetailerSwitch';
import { Icon } from './Icon';
import { PriceComparison, type Comparison } from './PriceComparison';

export type ProductCardProps = {
  product: Product;
  comparison?: Comparison;
  /**
   * Extra content for the expanded details panel (e.g. companion pairings).
   * Called only while details are open, so the owner can load data lazily.
   */
  renderRelated?: (product: Product) => ReactNode;
};

export function ProductCard({ product: p, comparison, renderRelated }: ProductCardProps) {
  const detailId = useId();
  const details = useRef<HTMLDetailsElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const failed = failedUrl === p.imageUrl;
  const retailer = retailerLabel(p.retailer);
  const expiry = p.sourceExpiresAt ? Date.parse(p.sourceExpiresAt) : NaN;
  const expired = p.sourceType === 'authorized' && Number.isFinite(expiry) && expiry <= Date.now();
  const checked = p.sourceCheckedAt || p.updatedAt;
  const date = checked ? new Date(checked) : null;
  const updated =
    date && !Number.isNaN(date.getTime())
      ? date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          timeZone: 'UTC',
        })
      : null;
  return (
    <article
      className="product"
      data-testid="product"
      data-id={p.id}
      data-retailer={p.retailer}
      data-stock={expired ? 'stale' : p.inStock ? 'in' : 'out'}
    >
      <div className="product-overview">
        <div className="art">
          <button
            type="button"
            className="art-open"
            aria-label={`View details for ${p.name}`}
            aria-expanded={expanded}
            aria-controls={detailId}
            onClick={() => {
              if (details.current) details.current.open = !details.current.open;
            }}
          >
            {failed ? (
              <span role="img" aria-label="Image unavailable">
                ◇
              </span>
            ) : (
              <img
                src={p.imageUrl}
                alt={
                  p.sourceType === 'synthetic' && p.imageUrl.startsWith('/images/photos/')
                    ? `Illustrative ${p.category} category photograph`
                    : p.name
                }
                loading="lazy"
                onError={() => setFailedUrl(p.imageUrl)}
              />
            )}
            <span className="art-hint" aria-hidden="true">
              {expanded ? 'Hide details' : 'View details'}
            </span>
          </button>
          <span className="source">
            {p.sourceType === 'synthetic' ? 'Simulated' : 'Authorized source'}
          </span>
        </div>
        <div className="product-copy">
          <div className="product-meta">
            <span>{p.brand}</span>
            <span className="product-retailer">
              <BrandMark retailer={p.retailer} />
              {retailer}
            </span>
          </div>
          <h2>{p.name}</h2>
          <div className="price">
            <strong>
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: p.currency }).format(
                p.priceCents / 100,
              )}
            </strong>
            <span className="stock">
              {expired ? 'Availability needs refresh' : p.inStock ? 'In stock' : 'Out of stock'}
            </span>
          </div>
          {p.sourceType === 'authorized' && !expired && p.productUrl?.startsWith('https://') ? (
            <a href={p.productUrl} target="_blank" rel="noopener noreferrer">
              View at source
            </a>
          ) : (
            <span className="offer-note">
              {p.sourceType === 'synthetic'
                ? 'Demo price, not a real offer'
                : 'Last observed price. Verify with the retailer.'}
            </span>
          )}
          <PriceComparison
            comparison={comparison}
            priceCents={p.priceCents}
            retailer={p.retailer}
          />
        </div>
      </div>
      <details
        ref={details}
        id={detailId}
        className="product-details"
        onToggle={(event) => setExpanded(event.currentTarget.open)}
      >
        <summary>
          Product details
          <Icon name="chevron" size={16} />
        </summary>
        <div className="detail-layout">
          <div className="detail-facts">
            {p.sourceType === 'synthetic' && p.imageUrl.startsWith('/images/photos/') && (
              <p>
                Illustrative category photo; color, style and brand may differ from this simulated
                item.{' '}
                <a href="/images/photos/credits.html" target="_blank" rel="noopener noreferrer">
                  Photo credits
                </a>
              </p>
            )}
            {p.description && <p>{p.description}</p>}
            <dl>
              <div>
                <dt>Category</dt>
                <dd>{p.category}</dd>
              </div>
              <div>
                <dt>Department</dt>
                <dd>{p.department}</dd>
              </div>
              {p.color && (
                <div>
                  <dt>Color</dt>
                  <dd>{p.color}</dd>
                </div>
              )}
              <div>
                <dt>Source</dt>
                <dd>
                  {p.sourceType === 'synthetic'
                    ? `${retailer} demo catalog`
                    : p.provider || 'Authorized feed'}
                </dd>
              </div>
              {p.offerScope && (
                <div>
                  <dt>Offer scope</dt>
                  <dd>{p.offerScope}</dd>
                </div>
              )}
              {updated && (
                <div>
                  <dt>{p.sourceType === 'synthetic' ? 'Catalog date' : 'Last checked'}</dt>
                  <dd>{updated}</dd>
                </div>
              )}
            </dl>
            {expired && (
              <p className="product-stale">
                Offer details have expired. A new retailer update is needed.
              </p>
            )}
          </div>
          {expanded && renderRelated?.(p)}
        </div>
      </details>
    </article>
  );
}
