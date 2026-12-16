import * as React from "react";
import {
  Primitive,
  type PrimitivePropsWithRef,
  Presence,
  DismissableLayer,
  useControllableState,
  useHoverIntent,
  composeEventHandlers,
  getTabbables,
} from "@kalidask/ark-headless";

/**
 * NavigationMenu — the retail mega menu.
 * - Mouse: opens on hover with intent delay; moving to a neighbour switches instantly.
 * - Touch / click: toggles.
 * - Keyboard: Enter/Space toggle, ArrowDown opens and focuses the first link,
 *   Escape closes and returns to the trigger, Tab out closes.
 * - One panel open at a time; outside click closes.
 * Styling: [data-part="trigger|content|link"], [data-state="open|closed"], [data-active].
 */
interface MenuContext {
  value: string;
  setValue: (v: string) => void;
  intent: ReturnType<typeof useHoverIntent>;
  pendingValue: React.MutableRefObject<string>;
  baseId: string;
  triggers: React.MutableRefObject<Map<string, HTMLButtonElement | null>>;
  /** Which value was opened by hover (a click right after shouldn't close it again). */
  hoverOpened: React.MutableRefObject<string>;
}
const Ctx = React.createContext<MenuContext | null>(null);
const ItemCtx = React.createContext<{ value: string } | null>(null);
const useMenu = (part: string) => {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error(`<NavigationMenu.${part}> must be inside <NavigationMenu.Root>`);
  return ctx;
};

export interface NavigationMenuRootProps extends PrimitivePropsWithRef<"nav"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  openDelay?: number;
  closeDelay?: number;
}

export const NavigationMenuRoot = React.forwardRef<HTMLElement, NavigationMenuRootProps>(function NavigationMenuRoot(props, ref) {
  const { value: valueProp, defaultValue = "", onValueChange, openDelay = 150, closeDelay = 250, ...rest } = props;
  const [value, setValue] = useControllableState({ prop: valueProp, defaultProp: defaultValue, onChange: onValueChange });
  const pendingValue = React.useRef("");
  const hoverOpened = React.useRef("");
  const valueRef = React.useRef(value);
  valueRef.current = value;
  const intent = useHoverIntent({
    openDelay,
    closeDelay,
    onOpen: () => {
      hoverOpened.current = pendingValue.current;
      setValue(pendingValue.current);
    },
    onClose: () => {
      hoverOpened.current = "";
      setValue("");
    },
  });
  const triggers = React.useRef(new Map<string, HTMLButtonElement | null>());
  const baseId = React.useId();
  const ctx = React.useMemo(() => ({ value, setValue, intent, pendingValue, baseId, triggers, hoverOpened }), [value, setValue, intent, baseId]);
  return (
    <Ctx.Provider value={ctx}>
      <Primitive.nav aria-label="Main" data-part="navigation-menu" data-state={value ? "open" : "closed"} {...rest} ref={ref} />
    </Ctx.Provider>
  );
});

export const NavigationMenuList = React.forwardRef<HTMLUListElement, PrimitivePropsWithRef<"ul">>(function NavigationMenuList(props, ref) {
  return <Primitive.ul data-part="list" {...props} ref={ref} />;
});

export const NavigationMenuItem = React.forwardRef<HTMLLIElement, PrimitivePropsWithRef<"li"> & { value?: string }>(function NavigationMenuItem({ value, ...props }, ref) {
  const auto = React.useId();
  const v = value ?? auto;
  return (
    <ItemCtx.Provider value={{ value: v }}>
      <Primitive.li data-part="item" {...props} ref={ref} />
    </ItemCtx.Provider>
  );
});

const ids = (base: string, value: string) => ({ trigger: `${base}-t-${value}`, content: `${base}-c-${value}` });

export const NavigationMenuTrigger = React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button">>(function NavigationMenuTrigger(props, ref) {
  const menu = useMenu("Trigger");
  const item = React.useContext(ItemCtx)!;
  const open = menu.value === item.value;
  const { trigger, content } = ids(menu.baseId, item.value);
  return (
    <Primitive.button
      type="button"
      id={trigger}
      aria-expanded={open}
      aria-controls={content}
      data-part="trigger"
      data-state={open ? "open" : "closed"}
      {...props}
      ref={(el: HTMLButtonElement | null) => {
        menu.triggers.current.set(item.value, el);
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      onPointerEnter={composeEventHandlers(props.onPointerEnter, (e: React.PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        menu.pendingValue.current = item.value;
        // Already showing a panel? Switch instantly, no second delay.
        menu.intent.enter(menu.value ? 0 : undefined);
      })}
      onPointerLeave={composeEventHandlers(props.onPointerLeave, (e: React.PointerEvent) => {
        if (e.pointerType === "mouse") menu.intent.leave();
      })}
      onClick={composeEventHandlers(props.onClick, () => {
        menu.intent.cancel();
        // Hover already opened it: the click confirms, it doesn't toggle it shut.
        if (open && menu.hoverOpened.current === item.value) {
          menu.hoverOpened.current = "";
          return;
        }
        menu.hoverOpened.current = "";
        menu.setValue(open ? "" : item.value);
      })}
      onKeyDown={composeEventHandlers(props.onKeyDown, (e: React.KeyboardEvent) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          menu.setValue(item.value);
          requestAnimationFrame(() => {
            const panel = document.getElementById(content);
            if (panel) getTabbables(panel)[0]?.focus();
          });
        }
      })}
    />
  );
});

export interface NavigationMenuContentProps extends PrimitivePropsWithRef<"div"> {
  forceMount?: boolean;
}

export const NavigationMenuContent = React.forwardRef<HTMLDivElement, NavigationMenuContentProps>(function NavigationMenuContent({ forceMount, ...props }, ref) {
  const menu = useMenu("Content");
  const item = React.useContext(ItemCtx)!;
  const open = menu.value === item.value;
  const { trigger, content } = ids(menu.baseId, item.value);
  const close = (focusTrigger: boolean) => {
    menu.setValue("");
    if (focusTrigger) menu.triggers.current.get(item.value)?.focus();
  };
  return (
    <Presence present={open} forceMount={forceMount}>
      <DismissableLayer
        asChild
        onEscapeKeyDown={(e) => {
          e.preventDefault();
          close(true);
        }}
        onPointerDownOutside={(e) => {
          // A click on any trigger is handled by that trigger.
          const target = e.detail.originalEvent.target as Node;
          for (const t of menu.triggers.current.values()) if (t?.contains(target)) return e.preventDefault();
        }}
        onFocusOutside={(e) => {
          const target = e.detail.originalEvent.target as Node;
          if (menu.triggers.current.get(item.value)?.contains(target)) e.preventDefault();
        }}
        onDismiss={() => close(false)}
      >
        <Primitive.div
          id={content}
          aria-labelledby={trigger}
          data-part="content"
          data-state={open ? "open" : "closed"}
          {...props}
          ref={ref}
          onPointerEnter={composeEventHandlers(props.onPointerEnter, (e: React.PointerEvent) => {
            if (e.pointerType === "mouse") menu.intent.cancel();
          })}
          onPointerLeave={composeEventHandlers(props.onPointerLeave, (e: React.PointerEvent) => {
            if (e.pointerType === "mouse") menu.intent.leave();
          })}
        />
      </DismissableLayer>
    </Presence>
  );
});

export interface NavigationMenuLinkProps extends PrimitivePropsWithRef<"a"> {
  /** Current page: sets aria-current="page" and data-active. */
  active?: boolean;
}

/** A link in the bar or in a panel. Selecting it closes the menu. */
export const NavigationMenuLink = React.forwardRef<HTMLAnchorElement, NavigationMenuLinkProps>(function NavigationMenuLink({ active, ...props }, ref) {
  const menu = useMenu("Link");
  return (
    <Primitive.a
      aria-current={active ? "page" : undefined}
      data-part="link"
      data-active={active ? "" : undefined}
      {...props}
      ref={ref}
      onClick={composeEventHandlers(props.onClick, () => menu.setValue(""))}
    />
  );
});

export const NavigationMenu = {
  Root: NavigationMenuRoot,
  List: NavigationMenuList,
  Item: NavigationMenuItem,
  Trigger: NavigationMenuTrigger,
  Content: NavigationMenuContent,
  Link: NavigationMenuLink,
};
