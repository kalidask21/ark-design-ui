import * as React from "react";
import { Slot } from "@kalidask/ark-headless";
import { cx } from "./cx";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "link";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Shows a spinner, keeps the width, blocks clicks, and tells screen readers it's busy. */
  loading?: boolean;
  iconStart?: React.ReactNode;
  iconEnd?: React.ReactNode;
  /** Render your own element (a router link) with button styles. */
  asChild?: boolean;
}

/** Pill button. Primary is solid ink; secondary is solid on light surfaces; outline for second actions. */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
  const { variant = "primary", size = "md", fullWidth, loading, iconStart, iconEnd, asChild, className, children, disabled, type, onClick, ...rest } = props;
  const Comp: any = asChild ? Slot : "button";
  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : (type ?? "button")}
      className={cx("ark-btn", `ark-btn--${variant}`, `ark-btn--${size}`, fullWidth && "ark-btn--full", className)}
      disabled={asChild ? undefined : disabled}
      aria-disabled={asChild && disabled ? true : undefined}
      aria-busy={loading || undefined}
      data-loading={loading ? "" : undefined}
      onClick={loading ? (e: React.MouseEvent) => e.preventDefault() : onClick}
      {...rest}
    >
      {asChild ? (
        children
      ) : (
        <>
          {iconStart ? <span className="ark-btn__icon">{iconStart}</span> : null}
          <span className="ark-btn__label">{children}</span>
          {iconEnd ? <span className="ark-btn__icon">{iconEnd}</span> : null}
          {loading ? <span className="ark-btn__spinner" aria-hidden /> : null}
        </>
      )}
    </Comp>
  );
});

export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  /** Required: what the button does ("Add to favourites"). */
  label: string;
  variant?: "plain" | "filled" | "outline";
  size?: "sm" | "md" | "lg";
  /** Number on a dot (bag count). 0 hides it. */
  count?: number;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(props, ref) {
  const { label, variant = "plain", size = "md", count, className, children, type = "button", ...rest } = props;
  return (
    <button ref={ref} type={type} aria-label={count ? `${label}, ${count} item${count === 1 ? "" : "s"}` : label} className={cx("ark-icon-btn", `ark-icon-btn--${variant}`, `ark-icon-btn--${size}`, className)} {...rest}>
      {children}
      {count ? (
        <span className="ark-icon-btn__count" aria-hidden>
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </button>
  );
});
