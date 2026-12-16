import * as React from "react";
import * as ReactDOM from "react-dom";
import { Primitive, type PrimitivePropsWithRef } from "./primitive";
import { useIsomorphicLayoutEffect } from "../utils/hooks";

export interface PortalProps extends PrimitivePropsWithRef<"div"> {
  /** Where to render. Defaults to `document.body`. */
  container?: Element | DocumentFragment | null;
}

/**
 * Renders its children into `container` (default `document.body`), outside any
 * `overflow: hidden` or stacking context. Waits for mount, so it is SSR-safe.
 */
export const Portal = React.forwardRef<HTMLDivElement, PortalProps>(function Portal({ container, ...props }, ref) {
  const [mounted, setMounted] = React.useState(false);
  useIsomorphicLayoutEffect(() => setMounted(true), []);
  const target = container ?? (mounted ? globalThis.document?.body : null);
  return target ? ReactDOM.createPortal(<Primitive.div data-ark-portal="" {...props} ref={ref} />, target) : null;
});
