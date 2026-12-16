import * as React from "react";
import { usePersistentState, VisuallyHidden } from "@kalidask/ark-headless";
import { formatMoney, type MoneyFormatOptions } from "./money";

export interface CartLine {
  /** Variant id: one line per variant. */
  id: string;
  productId?: string;
  title: string;
  /** "Signal yellow / M" */
  variantTitle?: string;
  /** Unit price in minor units. */
  price: number;
  compareAt?: number | null;
  quantity: number;
  /** Stock limit for this line. */
  maxQuantity?: number;
  image?: string;
  /** Anything else you need to render the line. */
  meta?: Record<string, unknown>;
}

export interface CartState {
  lines: CartLine[];
  /** Total units. */
  count: number;
  /** Sum of price × quantity, minor units. */
  subtotal: number;
  /** Saved against compare-at prices, minor units. */
  savings: number;
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  getLine: (id: string) => CartLine | undefined;
  /** Last change, for "Added to bag" toasts and the live region. */
  lastEvent: CartEvent | null;
  money: MoneyFormatOptions;
}
export type CartEvent = { type: "added" | "updated" | "removed"; line: CartLine; at: number };

const Ctx = React.createContext<CartState | null>(null);

export interface CartProviderProps {
  /** Controlled lines (e.g. from your API). */
  lines?: CartLine[];
  defaultLines?: CartLine[];
  onLinesChange?: (lines: CartLine[]) => void;
  /** Keep the cart in localStorage under this key. */
  persistKey?: string;
  currency?: string;
  locale?: string;
  /** Announce changes to screen readers ("Added Smock, Signal yellow / M to your bag."). Default true. */
  announce?: boolean;
  children?: React.ReactNode;
}

const clampQty = (q: number, max?: number) => Math.max(0, Math.min(max ?? Infinity, Math.floor(q)));

/**
 * CartProvider + useCart — the bag's state: add (merges by variant id and
 * respects stock), change quantity, remove, totals. Works uncontrolled, persisted,
 * or controlled when the server owns the cart.
 */
export function CartProvider({ lines: linesProp, defaultLines = [], onLinesChange, persistKey, currency = "USD", locale, announce = true, children }: CartProviderProps) {
  const [stored, setStored] = usePersistentState<CartLine[]>(persistKey ?? "", defaultLines, () => (persistKey && typeof window !== "undefined" ? window.localStorage : undefined));
  const controlled = linesProp !== undefined;
  const lines = controlled ? linesProp : stored;
  const linesRef = React.useRef(lines);
  linesRef.current = lines;
  const [lastEvent, setLastEvent] = React.useState<CartEvent | null>(null);

  const commit = React.useCallback(
    (next: CartLine[], event: CartEvent | null) => {
      linesRef.current = next;
      if (!controlled) setStored(next);
      onLinesChange?.(next);
      if (event) setLastEvent(event);
    },
    [controlled, setStored, onLinesChange],
  );

  const value = React.useMemo<CartState>(() => {
    const add: CartState["add"] = (line, quantity = 1) => {
      const cur = linesRef.current;
      const existing = cur.find((l) => l.id === line.id);
      if (existing) {
        const q = clampQty(existing.quantity + quantity, line.maxQuantity ?? existing.maxQuantity);
        const updated = { ...existing, ...line, quantity: q };
        commit(cur.map((l) => (l.id === line.id ? updated : l)), { type: "added", line: updated, at: Date.now() });
      } else {
        const q = clampQty(quantity, line.maxQuantity);
        if (q === 0) return;
        const created = { ...line, quantity: q };
        commit([...cur, created], { type: "added", line: created, at: Date.now() });
      }
    };
    const remove = (id: string) => {
      const cur = linesRef.current;
      const line = cur.find((l) => l.id === id);
      if (line) commit(cur.filter((l) => l.id !== id), { type: "removed", line, at: Date.now() });
    };
    const setQuantity = (id: string, quantity: number) => {
      const cur = linesRef.current;
      const line = cur.find((l) => l.id === id);
      if (!line) return;
      const q = clampQty(quantity, line.maxQuantity);
      if (q === 0) return remove(id);
      const updated = { ...line, quantity: q };
      commit(cur.map((l) => (l.id === id ? updated : l)), { type: "updated", line: updated, at: Date.now() });
    };
    return {
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((n, l) => n + l.price * l.quantity, 0),
      savings: lines.reduce((n, l) => n + Math.max(0, (l.compareAt ?? l.price) - l.price) * l.quantity, 0),
      add,
      setQuantity,
      remove,
      clear: () => commit([], null),
      getLine: (id) => lines.find((l) => l.id === id),
      lastEvent,
      money: { currency, locale },
    };
  }, [lines, commit, lastEvent, currency, locale]);

  const message = lastEvent && announce ? describe(lastEvent) : "";
  return (
    <Ctx.Provider value={value}>
      {children}
      {announce ? (
        <VisuallyHidden role="status" aria-live="polite" data-part="cart-announcer">
          {message}
        </VisuallyHidden>
      ) : null}
    </Ctx.Provider>
  );
}

function describe(e: CartEvent) {
  const name = e.line.variantTitle ? `${e.line.title}, ${e.line.variantTitle}` : e.line.title;
  if (e.type === "added") return `Added ${name} to your bag.`;
  if (e.type === "removed") return `Removed ${name} from your bag.`;
  return `${name}: quantity ${e.line.quantity}.`;
}

export function useCart(): CartState {
  const c = React.useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside <CartProvider>");
  return c;
}

/** Free-shipping meter: how far the subtotal is from the threshold. */
export function useFreeShipping(threshold: number, subtotal?: number) {
  const cart = React.useContext(Ctx);
  const total = subtotal ?? cart?.subtotal ?? 0;
  const remaining = Math.max(0, threshold - total);
  return {
    remaining,
    qualified: remaining === 0,
    /** 0–1 */
    progress: threshold > 0 ? Math.min(1, total / threshold) : 1,
    /** "$24.00", using the cart's currency */
    remainingText: formatMoney(remaining, cart?.money ?? {}),
  };
}
