import { retailerLabel, type Retailer } from './types';
import { BrandMark } from './RetailerSwitch';
import { Icon } from './Icon';
export type Comparison = {
  referencePriceCents: number;
  offers: { id: string; retailer: Retailer; priceCents: number; currency: string }[];
};
export function PriceComparison({
  comparison,
  priceCents,
  retailer,
}: {
  comparison?: Comparison;
  priceCents: number;
  /** The card's own retailer, so the badge can say whether this offer is the lowest. */
  retailer?: Retailer;
}) {
  if (!comparison || comparison.referencePriceCents !== priceCents || comparison.offers.length < 2)
    return null;
  const lowest = Math.min(...comparison.offers.map((offer) => offer.priceCents));
  const winners = comparison.offers.filter((offer) => offer.priceCents === lowest);
  const money = (value: number, currency: string) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value / 100);
  return (
    <details
      className="price-comparison"
      data-best={retailer && winners.some((w) => w.retailer === retailer) ? '' : undefined}
    >
      <summary>
        <Icon name="tag" size={16} />
        <span className="best-price-text">
          <span className="best-price-label">
            {winners.length > 1 ? 'Joint lowest in-stock demo price' : 'Lowest in-stock demo price'}
          </span>
          <span className="best-price-vendors">
            {winners.map((offer) => (
              <span key={offer.retailer}>
                <BrandMark retailer={offer.retailer} />
                {retailerLabel(offer.retailer)}
              </span>
            ))}
            <strong>{money(lowest, winners[0]?.currency ?? "USD")}</strong>
          </span>
        </span>
        <Icon name="chevron" size={16} />
      </summary>
      <div className="comparison-offers" role="group" aria-label="Demo price comparison">
        <p>
          In-stock demo prices for the same synthetic variant at {comparison.offers.length}{' '}
          retailers.
        </p>
        {comparison.offers.map((offer) => (
          <div key={offer.retailer} className={offer.priceCents === lowest ? 'is-cheapest' : ''}>
            <span>
              <BrandMark retailer={offer.retailer} />
              {retailerLabel(offer.retailer)}
              {offer.priceCents === lowest && <em>Lowest</em>}
            </span>
            <strong>{money(offer.priceCents, offer.currency)}</strong>
          </div>
        ))}
      </div>
    </details>
  );
}
