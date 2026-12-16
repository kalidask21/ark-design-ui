import * as React from "react";
import {
  Primitive,
  type PrimitivePropsWithRef,
  Presence,
  DismissableLayer,
  RovingFocusGroup,
  RovingFocusItem,
  useControllableState,
  useScrollState,
  useMediaQuery,
  composeEventHandlers,
} from "@kalidask/ark-headless";

/* --------------------------------------------------------------- FloatingMenu */

/**
 * FloatingMenu — a floating action button that fans out into actions
 * (chat, store locator, size help, back to top…). It's a real menu:
 * arrow keys move between actions, Escape closes and refocuses the button,
 * picking an action closes it, outside click closes it.
 * Each item gets `--index` and `data-index` for staggered animation.
 */
interface FabCtx {
  open: boolean;
  setOpen: (v: boolean) => void;
  menuId: string;
  triggerId: string;
  trigger: React.MutableRefObject<HTMLButtonElement | null>;
  focusOnOpen: React.MutableRefObject<"first" | "last">;
  placement: Placement;
}
type Placement = "top" | "bottom" | "left" | "right";
const Ctx = React.createContext<FabCtx | null>(null);
const useFab = (part: string) => {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error(`<FloatingMenu.${part}> must be inside <FloatingMenu.Root>`);
  return ctx;
};

export interface FloatingMenuRootProps extends PrimitivePropsWithRef<"div"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Which way the actions fan out. Default "top". */
  placement?: Placement;
}

export const FloatingMenuRoot = React.forwardRef<HTMLDivElement, FloatingMenuRootProps>(function FloatingMenuRoot(props, ref) {
  const { open: openProp, defaultOpen = false, onOpenChange, placement = "top", ...rest } = props;
  const [open, setOpen] = useControllableState({ prop: openProp, defaultProp: defaultOpen, onChange: onOpenChange });
  const base = React.useId();
  const trigger = React.useRef<HTMLButtonElement | null>(null);
  const focusOnOpen = React.useRef<"first" | "last">("first");
  const ctx = React.useMemo(() => ({ open, setOpen, menuId: `${base}-menu`, triggerId: `${base}-trigger`, trigger, focusOnOpen, placement }), [open, setOpen, base, placement]);
  return (
    <Ctx.Provider value={ctx}>
      <Primitive.div data-part="floating-menu" data-state={open ? "open" : "closed"} data-placement={placement} {...rest} ref={ref} />
    </Ctx.Provider>
  );
});

export const FloatingMenuTrigger = React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button">>(function FloatingMenuTrigger(props, ref) {
  const fab = useFab("Trigger");
  return (
    <Primitive.button
      type="button"
      id={fab.triggerId}
      aria-haspopup="menu"
      aria-expanded={fab.open}
      aria-controls={fab.open ? fab.menuId : undefined}
      data-part="trigger"
      data-state={fab.open ? "open" : "closed"}
      {...props}
      ref={(el: HTMLButtonElement | null) => {
        fab.trigger.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      onClick={composeEventHandlers(props.onClick, () => {
        fab.focusOnOpen.current = "first";
        fab.setOpen(!fab.open);
      })}
      onKeyDown={composeEventHandlers(props.onKeyDown, (e: React.KeyboardEvent) => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          fab.focusOnOpen.current = e.key === "ArrowUp" ? "last" : "first";
          fab.setOpen(true);
        }
      })}
    />
  );
});

export const FloatingMenuContent = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div"> & { forceMount?: boolean }>(function FloatingMenuContent({ forceMount, ...props }, ref) {
  const fab = useFab("Content");
  const node = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    if (!fab.open) return;
    const items = node.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])');
    if (!items?.length) return;
    (fab.focusOnOpen.current === "last" ? items[items.length - 1] : items[0])?.focus();
  }, [fab.open, fab.focusOnOpen]);
  const vertical = fab.placement === "top" || fab.placement === "bottom";
  return (
    <Presence present={fab.open} forceMount={forceMount}>
      <DismissableLayer
        asChild
        onEscapeKeyDown={(e) => {
          e.preventDefault();
          fab.setOpen(false);
          fab.trigger.current?.focus();
        }}
        onPointerDownOutside={(e) => {
          if (fab.trigger.current?.contains(e.detail.originalEvent.target as Node)) e.preventDefault();
        }}
        onFocusOutside={(e) => {
          if (fab.trigger.current?.contains(e.detail.originalEvent.target as Node)) e.preventDefault();
        }}
        onDismiss={() => fab.setOpen(false)}
      >
        <RovingFocusGroup
          asChild
          orientation={vertical ? "vertical" : "horizontal"}
          loop
        >
          <Primitive.div
            role="menu"
            id={fab.menuId}
            aria-labelledby={fab.triggerId}
            aria-orientation={vertical ? "vertical" : "horizontal"}
            data-part="content"
            data-state={fab.open ? "open" : "closed"}
            data-placement={fab.placement}
            {...props}
            ref={(el: HTMLDivElement | null) => {
              node.current = el;
              if (typeof ref === "function") ref(el);
              else if (ref) ref.current = el;
            }}
          />
        </RovingFocusGroup>
      </DismissableLayer>
    </Presence>
  );
});

export interface FloatingMenuItemProps extends Omit<PrimitivePropsWithRef<"button">, "onSelect"> {
  /** Position in the fan, for staggered animation. */
  index?: number;
  /** Called when chosen (click / Enter / Space). The menu closes unless you preventDefault the event. */
  onSelect?: (event: Event) => void;
}

export const FloatingMenuItem = React.forwardRef<HTMLButtonElement, FloatingMenuItemProps>(function FloatingMenuItem({ index = 0, onSelect, disabled, style, ...props }, ref) {
  const fab = useFab("Item");
  return (
    <RovingFocusItem asChild focusable={!disabled}>
      <Primitive.button
        type="button"
        role="menuitem"
        aria-disabled={disabled || undefined}
        data-part="item"
        data-index={index}
        data-disabled={disabled ? "" : undefined}
        style={{ ["--index" as string]: index, ...style }}
        {...props}
        ref={ref}
        onClick={composeEventHandlers(props.onClick, () => {
          if (disabled) return;
          const event = new CustomEvent("ark.floatingMenu.select", { cancelable: true });
          onSelect?.(event);
          if (!event.defaultPrevented) {
            fab.setOpen(false);
            fab.trigger.current?.focus();
          }
        })}
      />
    </RovingFocusItem>
  );
});

export const FloatingMenu = { Root: FloatingMenuRoot, Trigger: FloatingMenuTrigger, Content: FloatingMenuContent, Item: FloatingMenuItem };

/* ----------------------------------------------------------------- BackToTop */

export interface BackToTopProps extends PrimitivePropsWithRef<"button"> {
  /** Show after scrolling this far (px). Default 600. */
  showAfter?: number;
  /** Element to focus after scrolling (keeps keyboard users in sync). Default the AppShell main or body. */
  focusTargetId?: string;
}

/** Appears after scrolling; scrolls to top (instantly for reduced motion) and moves focus there. */
export const BackToTop = React.forwardRef<HTMLButtonElement, BackToTopProps>(function BackToTop({ showAfter = 600, focusTargetId = "main", ...props }, ref) {
  const { y } = useScrollState();
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const visible = y > showAfter;
  return (
    <Primitive.button
      type="button"
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      data-part="back-to-top"
      data-state={visible ? "visible" : "hidden"}
      {...props}
      ref={ref}
      onClick={composeEventHandlers(props.onClick, () => {
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        const target = document.getElementById(focusTargetId) ?? document.body;
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      })}
    />
  );
});
