import * as React from "react";
import {
  Primitive,
  type PrimitivePropsWithRef,
  SheetRoot,
  type SheetRootProps,
  useControllableState,
  composeEventHandlers,
  getTabbables,
} from "@kalidask/ark-headless";

/**
 * MobileNav — a drawer menu that drills down: Men → Shoes → Running.
 * Built on Sheet (use Sheet.Trigger / Portal / Overlay / Content inside it).
 * Each level is a <MobileNav.Panel id>; the stack resets when the drawer closes.
 * Panels get data-state="active|behind|ahead" and the root gets data-direction="forward|back"
 * so you can slide them.
 */
interface NavCtx {
  stack: string[];
  push: (id: string) => void;
  pop: () => void;
  reset: () => void;
  direction: "forward" | "back";
  close: () => void;
}
const Ctx = React.createContext<NavCtx | null>(null);
const useNav = (part: string) => {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error(`<MobileNav.${part}> must be inside <MobileNav.Root>`);
  return ctx;
};

export interface MobileNavRootProps extends SheetRootProps {
  /** id of the first panel. Default "root". */
  rootPanel?: string;
}

export function MobileNavRoot({ rootPanel = "root", open: openProp, defaultOpen = false, onOpenChange, children, ...sheet }: MobileNavRootProps) {
  const [open, setOpen] = useControllableState({ prop: openProp, defaultProp: defaultOpen, onChange: onOpenChange });
  const [stack, setStack] = React.useState<string[]>([rootPanel]);
  const [direction, setDirection] = React.useState<"forward" | "back">("forward");
  React.useEffect(() => {
    if (!open) {
      setStack([rootPanel]);
      setDirection("forward");
    }
  }, [open, rootPanel]);
  const ctx = React.useMemo<NavCtx>(
    () => ({
      stack,
      direction,
      push: (id) => {
        setDirection("forward");
        setStack((s) => [...s, id]);
      },
      pop: () => {
        setDirection("back");
        setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
      },
      reset: () => setStack([rootPanel]),
      close: () => setOpen(false),
    }),
    [stack, direction, rootPanel, setOpen],
  );
  return (
    <SheetRoot {...sheet} open={open} onOpenChange={setOpen}>
      <Ctx.Provider value={ctx}>{children}</Ctx.Provider>
    </SheetRoot>
  );
}

export interface MobileNavPanelProps extends PrimitivePropsWithRef<"div"> {
  id: string;
  /** Accessible name of this level, e.g. "Men". */
  label?: string;
}

export const MobileNavPanel = React.forwardRef<HTMLDivElement, MobileNavPanelProps>(function MobileNavPanel({ id, label, ...props }, ref) {
  const nav = useNav("Panel");
  const depth = nav.stack.indexOf(id);
  const activeDepth = nav.stack.length - 1;
  const state = depth === activeDepth ? "active" : depth >= 0 ? "behind" : "ahead";
  const node = React.useRef<HTMLDivElement | null>(null);
  const firstRender = React.useRef(true);
  React.useEffect(() => {
    const el = node.current;
    if (!el) return;
    el.toggleAttribute("inert", state !== "active");
    // Moving between levels: put focus on the new level (skip the initial open, FocusScope handles that).
    if (state === "active" && !firstRender.current) getTabbables(el)[0]?.focus();
    firstRender.current = false;
  }, [state]);
  return (
    <Primitive.div
      role="group"
      aria-label={label}
      aria-hidden={state !== "active"}
      data-part="panel"
      data-state={state}
      data-direction={nav.direction}
      data-depth={depth}
      {...props}
      ref={(el: HTMLDivElement | null) => {
        node.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
    />
  );
});

/** Opens the panel `to`. Announces itself as a submenu. */
export const MobileNavSubmenuTrigger = React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button"> & { to: string }>(function MobileNavSubmenuTrigger({ to, ...props }, ref) {
  const nav = useNav("SubmenuTrigger");
  return <Primitive.button type="button" aria-haspopup="true" data-part="submenu-trigger" {...props} ref={ref} onClick={composeEventHandlers(props.onClick, () => nav.push(to))} />;
});

export const MobileNavBack = React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button">>(function MobileNavBack(props, ref) {
  const nav = useNav("Back");
  return <Primitive.button type="button" data-part="back" {...props} ref={ref} onClick={composeEventHandlers(props.onClick, nav.pop)} />;
});

/** A destination link; following it closes the drawer. */
export const MobileNavLink = React.forwardRef<HTMLAnchorElement, PrimitivePropsWithRef<"a"> & { active?: boolean }>(function MobileNavLink({ active, ...props }, ref) {
  const nav = useNav("Link");
  return <Primitive.a aria-current={active ? "page" : undefined} data-part="link" data-active={active ? "" : undefined} {...props} ref={ref} onClick={composeEventHandlers(props.onClick, nav.close)} />;
});

export const useMobileNav = () => useNav("useMobileNav");

export const MobileNav = {
  Root: MobileNavRoot,
  Panel: MobileNavPanel,
  SubmenuTrigger: MobileNavSubmenuTrigger,
  Back: MobileNavBack,
  Link: MobileNavLink,
};
