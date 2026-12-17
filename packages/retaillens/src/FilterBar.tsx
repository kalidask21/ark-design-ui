import { Icon } from './Icon';

export type SearchFilters = { inStock: boolean; maxPrice: string; brand: string };
export const noFilters: SearchFilters = { inStock: false, maxPrice: '', brand: '' };
export const BRANDS = ['Meadow Lab', 'Stride Lab', 'Cedar Lab', 'Orbit Lab', 'Everyday Lab'];
const PRICES = ['5', '10', '25', '50', '100', '250'];

export const hasFilters = (f: SearchFilters) => f.inStock || !!f.maxPrice || !!f.brand;

/** Always-visible result summary and search filters. State is shown on the controls themselves. */
export function FilterBar({
  total,
  tookMs,
  query,
  filters,
  onFiltersChange,
  personalization,
}: {
  total?: number;
  tookMs?: number;
  query: string;
  filters: SearchFilters;
  onFiltersChange: (next: SearchFilters) => void;
  /** Present only when a saved profile exists, so the toggle is meaningful. */
  personalization?: { on: boolean; onToggle: () => void };
}) {
  const set = (patch: Partial<SearchFilters>) => onFiltersChange({ ...filters, ...patch });
  return (
    <div className="filter-bar">
      <p className="result-count" aria-live="polite">
        <strong>{total?.toLocaleString() ?? '—'}</strong>{' '}
        <span>
          {total === 1 ? 'result' : 'results'}
          {query ? ` for “${query}”` : ''}
        </span>
        {tookMs !== undefined && <span className="took"> in {tookMs} ms</span>}
      </p>
      <div className="filter-controls" role="group" aria-label="Filters">
        <button
          type="button"
          className="chip"
          aria-pressed={filters.inStock}
          onClick={() => set({ inStock: !filters.inStock })}
        >
          {filters.inStock && <Icon name="check" size={16} />}
          In stock
        </button>
        <span className="chip select-chip" data-active={!!filters.maxPrice || undefined}>
          <select
            aria-label="Maximum price"
            value={filters.maxPrice}
            onChange={(e) => set({ maxPrice: e.target.value })}
          >
            <option value="">Any price</option>
            {PRICES.map((p) => (
              <option key={p} value={p}>
                Under ${p}
              </option>
            ))}
          </select>
          <Icon name="chevron" size={16} />
        </span>
        <span className="chip select-chip" data-active={!!filters.brand || undefined}>
          <select
            aria-label="Brand"
            value={filters.brand}
            onChange={(e) => set({ brand: e.target.value })}
          >
            <option value="">All brands</option>
            {BRANDS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
          <Icon name="chevron" size={16} />
        </span>
        {personalization && (
          <button
            type="button"
            className="chip"
            aria-pressed={personalization.on}
            title="Saved preferences gently reorder relevant results"
            onClick={personalization.onToggle}
          >
            {personalization.on && <Icon name="check" size={16} />}
            Personalized
          </button>
        )}
        {hasFilters(filters) && (
          <button type="button" className="link-button" onClick={() => onFiltersChange(noFilters)}>
            Clear filters
          </button>
        )}
      </div>
      <span
        className="demo-note"
        title="Unofficial educational demo. No retailer affiliation. Products and prices are simulated."
      >
        Simulated catalog
      </span>
    </div>
  );
}
