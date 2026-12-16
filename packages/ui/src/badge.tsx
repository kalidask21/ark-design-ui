import * as React from "react";
import { cx } from "./cx";

export type BadgeTone = "neutral" | "sale" | "new" | "member" | "success" | "muted";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  /** `text` is the coloured line above a tile title ("Just in"); `solid` and `outline` are tags on images. */
  variant?: "text" | "solid" | "outline";
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge({ tone = "neutral", variant = "solid", className, ...props }, ref) {
  return <span ref={ref} className={cx("ark-badge", `ark-badge--${variant}`, `ark-badge--${tone}`, className)} {...props} />;
});
