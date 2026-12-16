import * as React from "react";

export interface FacetDef<T> {
  label: string;
  /** One or many values per item: a jacket has one category but several sizes. */
  getValue: (item: T) => string | string[] | undefined;
  /** Fixed order of values; otherwise they're listed in the order first seen. */
  order?: string[];
}
export interface SortDef<T> {
  label: string;
  compare: (a: T, b: T) => number;
}
export interface UseProductFiltersOptions<T, F extends string, S extends string> {
  items: T[];
  facets: Record<F, FacetDef<T>>;
  sorts?: Record<S, SortDef<T>>;
  defaultSort?: S;
  /** Enables the price range filter. Minor units. */
  getPrice?: (item: T) => number;
  /** Free-text match. */
  getText?: (item: T) => string;
  defaultSelected?: Partial<Record<F, string[]>>;
}

export interface FacetValue {
  value: string;
  /** Results you'd get with this value ticked, given every other filter. */
  count: number;
  selected: boolean;
}
export interface ActiveFilter {
  key: string;
  facet: string;
  label: string;
  value: string;
  remove: () => void;
}

const asArray = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

/**
 * useProductFilters — faceted filtering for a product list: values OR together
 * within a facet and AND across facets, counts update as you filter (zero-count
 * values can be disabled), plus price range, text search, sort and "active filter" chips.
 * Pure logic: render the facets with your own checkboxes, chips, or a Sheet on phones.
 */
export function useProductFilters<T, F extends string, S extends string = string>(opts: UseProductFiltersOptions<T, F, S>) {
  const { items, facets, sorts, defaultSort, getPrice, getText, defaultSelected = {} } = opts;
  const facetKeys = Object.keys(facets) as F[];
  const [selected, setSelected] = React.useState<Partial<Record<F, string[]>>>(defaultSelected);
  const [sort, setSort] = React.useState<S | undefined>(defaultSort);
  const [query, setQuery] = React.useState("");

  const bounds = React.useMemo<[number, number]>(() => {
    if (!getPrice || items.length === 0) return [0, 0];
    const prices = items.map(getPrice);
    return [Math.min(...prices), Math.max(...prices)];
  }, [items, getPrice]);
  const [priceRange, setPriceRangeRaw] = React.useState<[number, number] | null>(null);
  const price = priceRange ?? bounds;
  const priceActive = !!priceRange && (priceRange[0] > bounds[0] || priceRange[1] < bounds[1]);

  const passes = React.useCallback(
    (item: T, skip?: F) => {
      for (const f of facetKeys) {
        if (f === skip) continue;
        const sel = selected[f];
        if (sel && sel.length && !asArray(facets[f].getValue(item)).some((v) => sel.includes(v))) return false;
      }
      if (getPrice && priceActive) {
        const p = getPrice(item);
        if (p < price[0] || p > price[1]) return false;
      }
      if (getText && query.trim()) {
        const words = query.toLowerCase().split(/\s+/).filter(Boolean);
        const hay = getText(item).toLowerCase();
        if (!words.every((w) => hay.includes(w))) return false;
      }
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected, facets, getPrice, priceActive, price[0], price[1], getText, query],
  );

  const results = React.useMemo(() => {
    const out = items.filter((i) => passes(i));
    const s = sort && sorts?.[sort];
    return s ? [...out].sort(s.compare) : out;
  }, [items, passes, sort, sorts]);

  const values = React.useCallback(
    (facet: F): FacetValue[] => {
      const def = facets[facet];
      const seen: string[] = def.order ? [...def.order] : [];
      for (const i of items) for (const v of asArray(def.getValue(i))) if (!seen.includes(v)) seen.push(v);
      const pool = items.filter((i) => passes(i, facet));
      const sel = selected[facet] ?? [];
      return seen.map((value) => ({ value, selected: sel.includes(value), count: pool.filter((i) => asArray(def.getValue(i)).includes(value)).length }));
    },
    [facets, items, passes, selected],
  );

  const toggle = (facet: F, value: string, on?: boolean) =>
    setSelected((s) => {
      const cur = s[facet] ?? [];
      const has = cur.includes(value);
      const want = on ?? !has;
      if (want === has) return s;
      return { ...s, [facet]: want ? [...cur, value] : cur.filter((v) => v !== value) };
    });
  const clear = (facet?: F) => {
    if (facet) setSelected((s) => ({ ...s, [facet]: [] }));
    else {
      setSelected({});
      setPriceRangeRaw(null);
      setQuery("");
    }
  };
  const setPriceRange = (r: [number, number]) => {
    const lo = Math.max(bounds[0], Math.min(r[0], r[1]));
    const hi = Math.min(bounds[1], Math.max(r[0], r[1]));
    setPriceRangeRaw([lo, hi]);
  };

  const active: ActiveFilter[] = [];
  for (const f of facetKeys)
    for (const v of selected[f] ?? []) active.push({ key: `${f}:${v}`, facet: f, label: facets[f].label, value: v, remove: () => toggle(f, v, false) });
  if (priceActive) active.push({ key: "price", facet: "price", label: "Price", value: "", remove: () => setPriceRangeRaw(null) });

  return {
    results,
    total: items.length,
    facets: facetKeys.map((key) => ({ key, label: facets[key].label })),
    values,
    isSelected: (f: F, v: string) => (selected[f] ?? []).includes(v),
    toggle,
    clear,
    active,
    sort,
    setSort,
    sortOptions: sorts ? (Object.keys(sorts) as S[]).map((key) => ({ key, label: sorts[key].label })) : [],
    price,
    priceBounds: bounds,
    setPriceRange,
    query,
    setQuery,
  };
}
export type ProductFiltersState<T, F extends string, S extends string = string> = ReturnType<typeof useProductFilters<T, F, S>>;
