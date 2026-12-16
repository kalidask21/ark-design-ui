/**
 * Money is always an integer in minor units (cents, pence, yen) so sums never drift.
 * `formatMoney(129900, "USD")` → "$1,299.00".
 */
export interface MoneyFormatOptions {
  currency?: string;
  locale?: string;
  /** Drop ".00" on whole amounts. Default false. */
  trimWholeAmounts?: boolean;
}

const formatters = new Map<string, Intl.NumberFormat>();
function formatterFor(currency: string, locale: string | undefined, trim: boolean) {
  const key = `${locale ?? ""}|${currency}|${trim}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, { style: "currency", currency, ...(trim ? { minimumFractionDigits: 0 } : {}) });
    formatters.set(key, f);
  }
  return f;
}

/** Fraction digits for a currency (2 for USD, 0 for JPY, 3 for KWD). */
export function currencyDigits(currency: string): number {
  return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
}

export function formatMoney(amountMinor: number, currencyOrOptions: string | MoneyFormatOptions = {}): string {
  const opts = typeof currencyOrOptions === "string" ? { currency: currencyOrOptions } : currencyOrOptions;
  const currency = opts.currency ?? "USD";
  const major = amountMinor / 10 ** currencyDigits(currency);
  const trim = !!opts.trimWholeAmounts && Number.isInteger(major);
  return formatterFor(currency, opts.locale, trim).format(major);
}

/** Whole-percent saving of `amount` against `compareAt`, or 0 when it isn't a discount. */
export function discountPercent(amount: number, compareAt: number | undefined | null): number {
  if (!compareAt || compareAt <= amount) return 0;
  return Math.round(((compareAt - amount) / compareAt) * 100);
}
