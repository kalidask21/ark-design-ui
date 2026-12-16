import * as React from "react";
import { Sheet } from "@kalidask/ark-headless";
import { useCart, type CartLine } from "@kalidask/ark-commerce";
import { cx } from "./cx";
import { Button, IconButton } from "./button";
import { Price, QuantityStepper, ShippingMeter } from "./commerce";
import { BagIcon, CloseIcon, TrashIcon } from "./icons";
import { formatMoney } from "@kalidask/ark-commerce";

export interface CartDrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The button that opens it. Default: a bag icon with the count. */
  trigger?: React.ReactNode;
  /** Free-shipping threshold in minor units; omit to hide the meter. */
  freeShippingThreshold?: number;
  /** Draw the line image from the line (meta, image url). */
  renderImage?: (line: CartLine) => React.ReactNode;
  onCheckout?: () => void;
  /** Where "Continue shopping" on the empty bag goes. */
  shopHref?: string;
  /** Content under the lines: upsells, promo code field. */
  footerExtra?: React.ReactNode;
  title?: string;
}

/** The slide-out bag. Needs a <CartProvider> above it. */
export function CartDrawer({ open, defaultOpen, onOpenChange, trigger, freeShippingThreshold, renderImage, onCheckout, shopHref = "#", footerExtra, title = "Bag" }: CartDrawerProps) {
  const cart = useCart();
  return (
    <Sheet.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger === undefined ? (
        <Sheet.Trigger asChild>
          <IconButton label="Bag" count={cart.count}>
            <BagIcon />
          </IconButton>
        </Sheet.Trigger>
      ) : trigger === null ? null : (
        <Sheet.Trigger asChild>{trigger}</Sheet.Trigger>
      )}
      <Sheet.Portal>
        <Sheet.Overlay className="ark-overlay" />
        <Sheet.Content side="right" className="ark-drawer">
          <header className="ark-drawer__head">
            <Sheet.Title className="ark-drawer__title">
              {title}
              {cart.count ? <span className="ark-drawer__count"> ({cart.count})</span> : null}
            </Sheet.Title>
            <Sheet.Close asChild>
              <IconButton label="Close bag">
                <CloseIcon />
              </IconButton>
            </Sheet.Close>
          </header>
          {cart.lines.length === 0 ? (
            <div className="ark-drawer__empty">
              <Sheet.Description>Your bag is empty. Items you add will show up here.</Sheet.Description>
              <Button asChild variant="primary">
                <a href={shopHref}>Continue shopping</a>
              </Button>
            </div>
          ) : (
            <>
              <Sheet.Description className="ark-sr-only">
                {cart.count} items, subtotal {formatMoney(cart.subtotal, cart.money)}
              </Sheet.Description>
              {freeShippingThreshold ? <ShippingMeter threshold={freeShippingThreshold} className="ark-drawer__ship" /> : null}
              <ul className="ark-drawer__lines">
                {cart.lines.map((line) => (
                  <li key={line.id} className="ark-line">
                    <div className="ark-line__img">{renderImage?.(line)}</div>
                    <div className="ark-line__info">
                      <p className="ark-line__title">{line.title}</p>
                      {line.variantTitle ? <p className="ark-line__variant">{line.variantTitle}</p> : null}
                      <div className="ark-line__row">
                        <QuantityStepper size="sm" value={line.quantity} min={1} max={line.maxQuantity ?? 99} onValueChange={(q) => cart.setQuantity(line.id, q)} aria-label={`Quantity, ${line.title}`} />
                        <IconButton label={`Remove ${line.title}`} size="sm" onClick={() => cart.remove(line.id)}>
                          <TrashIcon size={18} />
                        </IconButton>
                      </div>
                    </div>
                    <Price amount={line.price * line.quantity} compareAt={line.compareAt ? line.compareAt * line.quantity : undefined} size="sm" currency={cart.money.currency} className="ark-line__price" />
                  </li>
                ))}
              </ul>
              {footerExtra}
              <footer className="ark-drawer__foot">
                <dl className="ark-summary">
                  {cart.savings > 0 ? (
                    <div className="ark-summary__row ark-summary__row--save">
                      <dt>You save</dt>
                      <dd>{formatMoney(cart.savings, cart.money)}</dd>
                    </div>
                  ) : null}
                  <div className={cx("ark-summary__row", "ark-summary__row--total")}>
                    <dt>Subtotal</dt>
                    <dd>{formatMoney(cart.subtotal, cart.money)}</dd>
                  </div>
                </dl>
                <p className="ark-drawer__note">Shipping and taxes are worked out at checkout.</p>
                <Button size="lg" fullWidth onClick={onCheckout}>
                  Checkout
                </Button>
              </footer>
            </>
          )}
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  );
}
