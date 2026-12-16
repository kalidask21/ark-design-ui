import * as React from "react";
import { composeEventHandlers } from "@kalidask/ark-core";
import { Primitive, type PrimitivePropsWithRef } from "../primitives/primitive";
import { Portal, type PortalProps } from "../primitives/portal";
import { Presence } from "../primitives/presence";
import { DismissableLayer, type DismissableLayerProps } from "../primitives/dismissable-layer";
import { FocusScope } from "../primitives/focus-scope";
import { useControllableState } from "../utils/hooks";
import { useBodyScrollLock } from "../utils/browser-hooks";

/**
 * Sheet — a dialog that slides in from an edge. The cart drawer, mobile nav,
 * filter panel and quick-view all use it. Modal by default: page scroll is
 * locked, focus is trapped and returns to the trigger, Escape and the overlay close it.
 *
 * Styling hooks: [data-part="overlay|content"], [data-state="open|closed"], [data-side].
 */
interface SheetContext {
  open: boolean;
  setOpen: (open: boolean) => void;
  modal: boolean;
  contentId: string;
  titleId: string;
  descriptionId: string;
}
const Ctx = React.createContext<SheetContext | null>(null);
function useSheet(part: string) {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error(`<Sheet.${part}> must be inside <Sheet.Root>`);
  return ctx;
}

export interface SheetRootProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Lock the page behind (default true). */
  modal?: boolean;
  children?: React.ReactNode;
}

export function SheetRoot({ open: openProp, defaultOpen = false, onOpenChange, modal = true, children }: SheetRootProps) {
  const [open, setOpen] = useControllableState({ prop: openProp, defaultProp: defaultOpen, onChange: onOpenChange });
  const base = React.useId();
  const value = React.useMemo(
    () => ({ open, setOpen, modal, contentId: `${base}-content`, titleId: `${base}-title`, descriptionId: `${base}-desc` }),
    [open, setOpen, modal, base],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const SheetTrigger = React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button">>(function SheetTrigger(props, ref) {
  const ctx = useSheet("Trigger");
  return (
    <Primitive.button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={ctx.open}
      aria-controls={ctx.open ? ctx.contentId : undefined}
      data-state={ctx.open ? "open" : "closed"}
      {...props}
      ref={ref}
      onClick={composeEventHandlers(props.onClick, () => ctx.setOpen(!ctx.open))}
    />
  );
});

export function SheetPortal(props: PortalProps) {
  return <Portal {...props} />;
}

export const SheetOverlay = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div"> & { forceMount?: boolean }>(function SheetOverlay({ forceMount, ...props }, ref) {
  const ctx = useSheet("Overlay");
  if (!ctx.modal) return null;
  return (
    <Presence present={ctx.open} forceMount={forceMount}>
      <Primitive.div data-part="overlay" data-state={ctx.open ? "open" : "closed"} aria-hidden {...props} ref={ref} />
    </Presence>
  );
});

export interface SheetContentProps extends Omit<DismissableLayerProps, "onDismiss" | "disableOutsidePointerEvents"> {
  side?: "left" | "right" | "top" | "bottom";
  forceMount?: boolean;
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
}

export const SheetContent = React.forwardRef<HTMLDivElement, SheetContentProps>(function SheetContent(props, ref) {
  const { side = "right", forceMount, onOpenAutoFocus, onCloseAutoFocus, children, ...rest } = props;
  const ctx = useSheet("Content");
  useBodyScrollLock(ctx.open && ctx.modal);
  return (
    <Presence present={ctx.open} forceMount={forceMount}>
      <DismissableLayer
        asChild
        disableOutsidePointerEvents={ctx.modal}
        {...rest}
        onDismiss={() => ctx.setOpen(false)}
      >
        <FocusScope
          ref={ref}
          trapped={ctx.modal}
          loop
          onMountAutoFocus={onOpenAutoFocus}
          onUnmountAutoFocus={onCloseAutoFocus}
          role="dialog"
          id={ctx.contentId}
          aria-modal={ctx.modal || undefined}
          aria-labelledby={ctx.titleId}
          aria-describedby={ctx.descriptionId}
          data-part="content"
          data-side={side}
          data-state={ctx.open ? "open" : "closed"}
        >
          {children}
        </FocusScope>
      </DismissableLayer>
    </Presence>
  );
});

export const SheetTitle = React.forwardRef<HTMLHeadingElement, PrimitivePropsWithRef<"h2">>(function SheetTitle(props, ref) {
  const ctx = useSheet("Title");
  return <Primitive.h2 id={ctx.titleId} data-part="title" {...props} ref={ref} />;
});

export const SheetDescription = React.forwardRef<HTMLParagraphElement, PrimitivePropsWithRef<"p">>(function SheetDescription(props, ref) {
  const ctx = useSheet("Description");
  return <Primitive.p id={ctx.descriptionId} data-part="description" {...props} ref={ref} />;
});

export const SheetClose = React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button">>(function SheetClose(props, ref) {
  const ctx = useSheet("Close");
  return <Primitive.button type="button" data-part="close" {...props} ref={ref} onClick={composeEventHandlers(props.onClick, () => ctx.setOpen(false))} />;
});

/** Read or drive the nearest Sheet from inside it (e.g. close after "Checkout"). */
export function useSheetContext() {
  return useSheet("useSheetContext");
}

export const Sheet = {
  Root: SheetRoot,
  Trigger: SheetTrigger,
  Portal: SheetPortal,
  Overlay: SheetOverlay,
  Content: SheetContent,
  Title: SheetTitle,
  Description: SheetDescription,
  Close: SheetClose,
};
