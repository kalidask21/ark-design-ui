import * as React from "react";
import { cx } from "./cx";
import { ChevronDownIcon } from "./icons";

export interface AccordionItemProps extends Omit<React.DetailsHTMLAttributes<HTMLDetailsElement>, "title"> {
  title: React.ReactNode;
  /** Right-aligned summary (the selected count in a filter: "2"). */
  meta?: React.ReactNode;
}

/**
 * Disclosure rows for product details, FAQs and filter groups. Built on
 * <details>, so it opens with find-in-page and works before JavaScript loads.
 * Give several the same `name` to make them exclusive.
 */
export const AccordionItem = React.forwardRef<HTMLDetailsElement, AccordionItemProps>(function AccordionItem({ title, meta, className, children, ...props }, ref) {
  return (
    <details ref={ref} className={cx("ark-accordion", className)} {...props}>
      <summary className="ark-accordion__summary">
        <span className="ark-accordion__title">{title}</span>
        {meta != null ? <span className="ark-accordion__meta">{meta}</span> : null}
        <ChevronDownIcon size={20} className="ark-accordion__chevron" />
      </summary>
      <div className="ark-accordion__body">{children}</div>
    </details>
  );
});

export const Accordion = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => <div className={cx("ark-accordion-group", className)} {...props} />;
