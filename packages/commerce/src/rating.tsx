import * as React from "react";
import { Primitive, type PrimitivePropsWithRef } from "@kalidask/ark-headless";

/** Fill of each star, 0–1: getStarFills(3.6) → [1, 1, 1, 0.6, 0]. */
export function getStarFills(value: number, max = 5): number[] {
  return Array.from({ length: max }, (_, i) => Math.min(1, Math.max(0, value - i)));
}

export interface RatingProps extends Omit<PrimitivePropsWithRef<"span">, "children"> {
  value: number;
  max?: number;
  /** Number of reviews, read out after the score. */
  count?: number;
  /** Draw one star; `fill` is 0–1. The whole group is one image to screen readers. */
  renderStar?: (fill: number, index: number) => React.ReactNode;
  /** Accessible label. Default "4.6 out of 5 stars, 128 reviews". */
  label?: (value: number, max: number, count?: number) => string;
  children?: React.ReactNode;
}

const defaultLabel = (v: number, max: number, count?: number) =>
  `${Number(v.toFixed(1))} out of ${max} stars${count != null ? `, ${count} review${count === 1 ? "" : "s"}` : ""}`;

/** Rating — read-only star score. Styling: [data-part="rating|stars|star"], --fill on each star (0–100%). */
export const Rating = React.forwardRef<HTMLSpanElement, RatingProps>(function Rating(props, ref) {
  const { value, max = 5, count, renderStar, label = defaultLabel, children, ...rest } = props;
  const fills = getStarFills(value, max);
  return (
    <Primitive.span data-part="rating" {...rest} ref={ref}>
      <span role="img" aria-label={label(value, max, count)} data-part="stars">
        {fills.map((fill, i) =>
          renderStar ? (
            <React.Fragment key={i}>{renderStar(fill, i)}</React.Fragment>
          ) : (
            <span key={i} aria-hidden data-part="star" data-fill={fill === 1 ? "full" : fill === 0 ? "empty" : "partial"} style={{ ["--fill" as string]: `${fill * 100}%` }} />
          ),
        )}
      </span>
      {children}
    </Primitive.span>
  );
});
