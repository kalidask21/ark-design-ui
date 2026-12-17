import type { Product } from './types';

export type RelatedPairing = {
  /** Companion search term, e.g. "tomato". */
  term: string;
  status: 'loading' | 'error' | 'empty' | 'ready';
  product?: Product;
};

const money = (p: Product) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: p.currency }).format(
    p.priceCents / 100,
  );

/** "Goes well with" pairings inside expanded product details. Data loading belongs to the owner. */
export function RelatedProductsView({
  pairings,
  onSearch,
}: {
  pairings: RelatedPairing[];
  onSearch: (query: string) => void;
}) {
  if (!pairings.length) return null;
  return (
    <section className="related-products" aria-label="Recommended companion products">
      <h3>Goes well with</h3>
      <p>Suggested pairings from this retailer. Separate from your search results.</p>
      <div className="related-grid">
        {pairings.map(({ term, status, product: item }) => (
          <div className="related-item" key={term}>
            {item && <img src={item.imageUrl} alt={`Illustrative ${term}`} loading="lazy" />}
            <div>
              <strong>{term.charAt(0).toUpperCase() + term.slice(1)}</strong>
              {item ? (
                <>
                  <span>{item.name}</span>
                  <span>
                    {money(item)} {item.sourceType === 'synthetic' ? 'simulated' : 'last observed'}
                  </span>
                </>
              ) : (
                <span role="status">
                  {status === 'loading'
                    ? 'Finding a pairing…'
                    : status === 'error'
                      ? 'Pairing unavailable'
                      : 'No matching catalog product'}
                </span>
              )}
              <button type="button" onClick={() => onSearch(term)}>
                Search {term}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
