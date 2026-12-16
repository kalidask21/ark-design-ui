import * as React from "react";
import type { FacetValue, ActiveFilter } from "@kalidask/ark-commerce";
import { cx } from "./cx";
import { AccordionItem } from "./accordion";
import { Checkbox, Chip } from "./fields";
import { formatMoney } from "@kalidask/ark-commerce";

/** The slice of useProductFilters() these components read. Pass the hook's return value. */
export interface FiltersLike {
  facets: { key: string; label: string }[];
  values: (facet: any) => FacetValue[];
  toggle: (facet: any, value: string, on?: boolean) => void;
  clear: (facet?: any) => void;
  active: ActiveFilter[];
  price: [number, number];
  priceBounds: [number, number];
  setPriceRange: (r: [number, number]) => void;
  results: unknown[];
  total: number;
}

export interface FilterPanelProps {
  filters: FiltersLike;
  /** Facets drawn as colour dots: { color: { Black: "#000", ... } }. */
  swatches?: Record<string, Record<string, string>>;
  /** Facets open at first. Default: the first two. */
  defaultOpen?: string[];
  /** Hide values that would give no results (instead of disabling them). */
  hideEmpty?: boolean;
  /** Price slider step, minor units. Default 500 ($5). */
  priceStep?: number;
  currency?: string;
  className?: string;
}

/** The left rail on listing pages (or the body of a filter Sheet on phones). */
export function FilterPanel({ filters, swatches = {}, defaultOpen, hideEmpty, priceStep = 500, currency, className }: FilterPanelProps) {
  const open = defaultOpen ?? filters.facets.slice(0, 2).map((f) => f.key);
  return (
    <div className={cx("ark-filters", className)}>
      {filters.facets.map((f) => {
        const values = filters.values(f.key).filter((v) => !hideEmpty || v.count > 0 || v.selected);
        const selectedCount = values.filter((v) => v.selected).length;
        const colors = swatches[f.key];
        return (
          <AccordionItem key={f.key} title={f.label} meta={selectedCount || undefined} open={open.includes(f.key) || undefined}>
            {colors ? (
              <div className="ark-filter-swatches" role="group" aria-label={f.label}>
                {values.map((v) => (
                  <button
                    key={v.value}
                    type="button"
                    className="ark-filter-swatch"
                    aria-pressed={v.selected}
                    disabled={v.count === 0 && !v.selected}
                    onClick={() => filters.toggle(f.key, v.value)}
                  >
                    <span className="ark-filter-swatch__dot" style={{ background: colors[v.value] ?? "var(--ark-surface-2)" }} />
                    <span>{v.value}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="ark-filter-list" role="group" aria-label={f.label}>
                {values.map((v) => (
                  <Checkbox key={v.value} label={v.value} count={v.count} checked={v.selected} disabled={v.count === 0 && !v.selected} onChange={(e) => filters.toggle(f.key, v.value, e.target.checked)} />
                ))}
              </div>
            )}
          </AccordionItem>
        );
      })}
      {filters.priceBounds[1] > filters.priceBounds[0] ? (
        <AccordionItem title="Price" open={open.includes("price") || undefined}>
          <PriceRange filters={filters} step={priceStep} currency={currency} />
        </AccordionItem>
      ) : null}
    </div>
  );
}

function PriceRange({ filters, step, currency }: { filters: FiltersLike; step: number; currency?: string }) {
  const [lo, hi] = filters.price;
  const [min, max] = filters.priceBounds;
  const pct = (n: number) => ((n - min) / (max - min)) * 100;
  const fmt = (n: number) => formatMoney(n, { currency, trimWholeAmounts: true });
  return (
    <div className="ark-range">
      <div className="ark-range__values" aria-hidden>
        <span>{fmt(lo)}</span>
        <span>{fmt(hi)}</span>
      </div>
      <div className="ark-range__track" style={{ ["--lo" as string]: `${pct(lo)}%`, ["--hi" as string]: `${pct(hi)}%` }}>
        <input type="range" aria-label="Minimum price" aria-valuetext={fmt(lo)} min={min} max={max} step={step} value={lo} onChange={(e) => filters.setPriceRange([Math.min(Number(e.target.value), hi), hi])} />
        <input type="range" aria-label="Maximum price" aria-valuetext={fmt(hi)} min={min} max={max} step={step} value={hi} onChange={(e) => filters.setPriceRange([lo, Math.max(Number(e.target.value), lo)])} />
      </div>
    </div>
  );
}

export interface ActiveFiltersProps {
  filters: FiltersLike;
  /** Format the price chip. */
  currency?: string;
  className?: string;
}
/** Chips for every active filter, each removable, plus "Clear all". Renders nothing when no filters are on. */
export function ActiveFilters({ filters, currency, className }: ActiveFiltersProps) {
  if (!filters.active.length) return null;
  return (
    <div className={cx("ark-active-filters", className)} role="group" aria-label="Active filters">
      {filters.active.map((a) => (
        <Chip key={a.key} onRemove={a.remove} aria-label={`Remove filter ${a.label}: ${a.value || priceText(filters, currency)}`}>
          {a.value || priceText(filters, currency)}
        </Chip>
      ))}
      <button type="button" className="ark-link-btn" onClick={() => filters.clear()}>
        Clear all
      </button>
    </div>
  );
}
const priceText = (f: FiltersLike, currency?: string) => `${formatMoney(f.price[0], { currency, trimWholeAmounts: true })}–${formatMoney(f.price[1], { currency, trimWholeAmounts: true })}`;
