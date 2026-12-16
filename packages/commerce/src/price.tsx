import * as React from "react";
import { Primitive, type PrimitivePropsWithRef, VisuallyHidden } from "@kalidask/ark-headless";
import { formatMoney, discountPercent, type MoneyFormatOptions } from "./money";

export interface PriceProps extends Omit<PrimitivePropsWithRef<"span">, "children">, MoneyFormatOptions {
  /** Current price in minor units. */
  amount: number;
  /** Original price in minor units; shown struck through when higher than `amount`. */
  compareAt?: number | null;
  /** Lower bound of a range ("From $40"): pass when variants have different prices. */
  from?: boolean;
  /** Show "-25%" after the prices. Default false. */
  showDiscount?: boolean;
  /** Screen-reader words. Defaults: "Sale price", "Regular price", "From". */
  labels?: { sale?: string; regular?: string; from?: string };
}

/**
 * Price — current price, struck-through original, discount. Screen readers hear
 * "Sale price $90.00, Regular price $120.00" rather than two bare numbers.
 * Styling: [data-part="price|current|compare|discount"], [data-on-sale].
 */
export const Price = React.forwardRef<HTMLSpanElement, PriceProps>(function Price(props, ref) {
  const { amount, compareAt, from, showDiscount, labels, currency, locale, trimWholeAmounts, ...rest } = props;
  const money = { currency, locale, trimWholeAmounts };
  const pct = discountPercent(amount, compareAt);
  const onSale = pct > 0;
  const l = { sale: "Sale price", regular: "Regular price", from: "From", ...labels };
  return (
    <Primitive.span data-part="price" data-on-sale={onSale ? "" : undefined} {...rest} ref={ref}>
      <span data-part="current">
        {from ? `${l.from} ` : null}
        {onSale ? <VisuallyHidden>{l.sale} </VisuallyHidden> : null}
        {formatMoney(amount, money)}
      </span>
      {onSale ? (
        <>
          {" "}
          <s data-part="compare">
            <VisuallyHidden>{l.regular} </VisuallyHidden>
            {formatMoney(compareAt!, money)}
          </s>
          {showDiscount ? (
            <>
              {" "}
              <span data-part="discount">-{pct}%</span>
            </>
          ) : null}
        </>
      ) : null}
    </Primitive.span>
  );
});
