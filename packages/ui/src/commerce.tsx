import * as React from "react";
import {
  Price as PriceBase,
  type PriceProps as PriceBaseProps,
  Rating,
  VariantPicker,
  useVariantPicker,
  QuantityStepper as Stepper,
  type QuantityStepperRootProps,
  useFreeShipping,
} from "@kalidask/ark-commerce";
import { cx } from "./cx";
import { MinusIcon, PlusIcon, TruckIcon } from "./icons";

/* ---------- Price ---------- */
export interface PriceProps extends PriceBaseProps {
  size?: "sm" | "md" | "lg";
}
/** Current price in ink, original struck through in grey, discount in sale red. */
export function Price({ size = "md", className, ...props }: PriceProps) {
  return <PriceBase className={cx("ark-price", `ark-price--${size}`, className)} {...props} />;
}

/* ---------- Stars ---------- */
export interface StarRatingProps {
  value: number;
  count?: number;
  /** Show "4.6" before the stars. */
  showValue?: boolean;
  size?: number;
  className?: string;
  /** Link to the reviews section. */
  href?: string;
}
export function StarRating({ value, count, showValue, size = 16, className, href }: StarRatingProps) {
  const body = (
    <Rating
      value={value}
      count={count}
      className={cx("ark-rating", className)}
      renderStar={(fill, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden className="ark-rating__star">
          <defs>
            <linearGradient id={`ark-star-${i}-${Math.round(fill * 100)}`}>
              <stop offset={`${fill * 100}%`} stopColor="currentColor" />
              <stop offset={`${fill * 100}%`} stopColor="var(--ark-line)" />
            </linearGradient>
          </defs>
          <path fill={`url(#ark-star-${i}-${Math.round(fill * 100)})`} d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8L12 2.5Z" />
        </svg>
      )}
    >
      {showValue ? <span className="ark-rating__value" aria-hidden>{value.toFixed(1)}</span> : null}
      {count != null ? <span className="ark-rating__count" aria-hidden>({count})</span> : null}
    </Rating>
  );
  return href ? <a href={href} className="ark-rating-link">{body}</a> : body;
}

/* ---------- Colour + size pickers (inside VariantPicker.Root / .Provider) ---------- */
export interface ColorOption {
  value: string;
  /** CSS colour, or two for a split swatch: ["#000", "#fff"]. */
  swatch: string | [string, string];
  /** Small product image instead of a dot (image swatches). */
  image?: React.ReactNode;
}
export interface ColorPickerProps {
  /** Option name in the product, usually "Color". */
  name?: string;
  label?: React.ReactNode;
  colors: ColorOption[];
  /** `dot` circles, or `tile` image thumbnails. */
  appearance?: "dot" | "tile";
  className?: string;
}
export function ColorPicker({ name = "Color", label = "Colour", colors, appearance = "dot", className }: ColorPickerProps) {
  return (
    <VariantPicker.Option name={name} className={cx("ark-picker", className)}>
      <div className="ark-picker__head">
        <VariantPicker.Label className="ark-picker__label">{label}</VariantPicker.Label>
        <span className="ark-picker__selected">
          <VariantPicker.SelectedValue />
        </span>
      </div>
      <VariantPicker.Values className={cx("ark-swatches", `ark-swatches--${appearance}`)}>
        {colors.map((c) => (
          <VariantPicker.Value key={c.value} value={c.value} aria-label={c.value} title={c.value} className="ark-swatch">
            {appearance === "tile" && c.image ? (
              c.image
            ) : (
              <span
                className="ark-swatch__fill"
                style={{ background: Array.isArray(c.swatch) ? `linear-gradient(135deg, ${c.swatch[0]} 50%, ${c.swatch[1]} 50%)` : c.swatch }}
              />
            )}
          </VariantPicker.Value>
        ))}
      </VariantPicker.Values>
    </VariantPicker.Option>
  );
}

export interface SizePickerProps {
  name?: string;
  label?: React.ReactNode;
  sizes: string[];
  /** A "Size guide" link or button on the label row. */
  action?: React.ReactNode;
  /** Columns on the grid. Default 5 (shoes), use 4 for XS–XXL. */
  columns?: number;
  /** Message under the grid (stock, fit advice). */
  note?: React.ReactNode;
  /** Shows an error ("Select a size") and outlines the grid. */
  error?: React.ReactNode;
  className?: string;
}
export function SizePicker({ name = "Size", label = "Select size", sizes, action, columns = 5, note, error, className }: SizePickerProps) {
  const errorId = React.useId();
  return (
    <VariantPicker.Option name={name} className={cx("ark-picker", !!error && "ark-picker--invalid", className)}>
      <div className="ark-picker__head">
        <VariantPicker.Label className="ark-picker__label">{label}</VariantPicker.Label>
        {action}
      </div>
      <VariantPicker.Values className="ark-sizes" style={{ ["--cols" as string]: columns }} aria-describedby={error ? errorId : undefined} aria-invalid={error ? true : undefined}>
        {sizes.map((s) => (
          <SizeButton key={s} name={name} value={s} />
        ))}
      </VariantPicker.Values>
      {error ? <p id={errorId} className="ark-picker__error">{error}</p> : note ? <p className="ark-picker__note">{note}</p> : null}
    </VariantPicker.Option>
  );
}
function SizeButton({ name, value }: { name: string; value: string }) {
  const p = useVariantPicker();
  const available = p.isAvailable(name, value);
  return (
    <VariantPicker.Value value={value} className="ark-size" aria-label={available ? value : `${value}, sold out`}>
      {value}
    </VariantPicker.Value>
  );
}

/* ---------- Quantity ---------- */
export interface QuantityStepperProps extends QuantityStepperRootProps {
  size?: "sm" | "md";
}
export function QuantityStepper({ size = "md", className, ...props }: QuantityStepperProps) {
  return (
    <Stepper.Root aria-label="Quantity" className={cx("ark-stepper", `ark-stepper--${size}`, className)} {...props}>
      <Stepper.Decrement className="ark-stepper__btn">
        <MinusIcon size={16} />
      </Stepper.Decrement>
      <Stepper.Input className="ark-stepper__input" />
      <Stepper.Increment className="ark-stepper__btn">
        <PlusIcon size={16} />
      </Stepper.Increment>
    </Stepper.Root>
  );
}

/* ---------- Free shipping ---------- */
export interface ShippingMeterProps {
  /** Free-shipping threshold, minor units. */
  threshold: number;
  /** Defaults to the cart subtotal. */
  subtotal?: number;
  className?: string;
  /** Override the copy. */
  messages?: { remaining?: (amount: string) => React.ReactNode; qualified?: React.ReactNode };
}
export function ShippingMeter({ threshold, subtotal, className, messages }: ShippingMeterProps) {
  const ship = useFreeShipping(threshold, subtotal);
  const text = ship.qualified
    ? (messages?.qualified ?? "Your order ships free.")
    : (messages?.remaining?.(ship.remainingText) ?? (
        <>
          Add <strong>{ship.remainingText}</strong> more for free shipping.
        </>
      ));
  return (
    <div className={cx("ark-ship", ship.qualified && "ark-ship--done", className)}>
      <p className="ark-ship__text">
        <TruckIcon size={20} />
        <span>{text}</span>
      </p>
      <div className="ark-ship__track" role="progressbar" aria-label="Progress to free shipping" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(ship.progress * 100)}>
        <span className="ark-ship__bar" style={{ width: `${ship.progress * 100}%` }} />
      </div>
    </div>
  );
}
