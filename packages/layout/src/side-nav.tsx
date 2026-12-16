import * as React from "react";
import { Primitive, type PrimitivePropsWithRef, useControllableState, usePersistentState, composeEventHandlers } from "@kalidask/ark-headless";
import { useAppShell } from "./shell";

/**
 * SideNav — account pages, filters column, docs, admin.
 * Collapsible sections (remembered with `persistKey`), an icon-only rail mode
 * (`collapsed`, shared with AppShell when inside one), and active-item marking.
 * Styling: [data-collapsed], [data-part="section|section-trigger|section-content|item"], [data-state], [data-active].
 */
interface SideNavCtx {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  isOpen: (v: string) => boolean;
  toggle: (v: string) => void;
  baseId: string;
}
const Ctx = React.createContext<SideNavCtx | null>(null);
const SectionCtx = React.createContext<{ value: string } | null>(null);
const useSideNav = (part: string) => {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error(`<SideNav.${part}> must be inside <SideNav.Root>`);
  return ctx;
};

export interface SideNavRootProps extends PrimitivePropsWithRef<"nav"> {
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (v: boolean) => void;
  /** Sections open by default. */
  defaultOpenSections?: string[];
  /** Remember which sections are open under this localStorage key. */
  persistKey?: string;
}

export const SideNavRoot = React.forwardRef<HTMLElement, SideNavRootProps>(function SideNavRoot(props, ref) {
  const { collapsed: collapsedProp, defaultCollapsed = false, onCollapsedChange, defaultOpenSections = [], persistKey, ...rest } = props;
  const shell = useAppShell();
  const [ownCollapsed, setOwnCollapsed] = useControllableState({ prop: collapsedProp, defaultProp: defaultCollapsed, onChange: onCollapsedChange });
  // Inside an AppShell (and not controlled here), share its sidebar state.
  const useShell = shell && collapsedProp === undefined;
  const collapsed = useShell ? shell.sidebarCollapsed : ownCollapsed;
  const setCollapsed = useShell ? shell.setSidebarCollapsed : setOwnCollapsed;

  const [open, setOpen] = usePersistentState<string[]>(persistKey ?? "", defaultOpenSections, () => (persistKey && typeof window !== "undefined" ? window.localStorage : undefined));
  const baseId = React.useId();
  const ctx = React.useMemo<SideNavCtx>(
    () => ({
      collapsed,
      setCollapsed,
      isOpen: (v) => open.includes(v),
      toggle: (v) => setOpen((o) => (o.includes(v) ? o.filter((x) => x !== v) : [...o, v])),
      baseId,
    }),
    [collapsed, setCollapsed, open, setOpen, baseId],
  );
  return (
    <Ctx.Provider value={ctx}>
      <Primitive.nav data-part="side-nav" data-collapsed={collapsed ? "" : undefined} {...rest} ref={ref} />
    </Ctx.Provider>
  );
});

export const SideNavSection = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div"> & { value: string }>(function SideNavSection({ value, ...props }, ref) {
  const nav = useSideNav("Section");
  return (
    <SectionCtx.Provider value={{ value }}>
      <Primitive.div data-part="section" data-state={nav.isOpen(value) ? "open" : "closed"} {...props} ref={ref} />
    </SectionCtx.Provider>
  );
});

export const SideNavSectionTrigger = React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button">>(function SideNavSectionTrigger(props, ref) {
  const nav = useSideNav("SectionTrigger");
  const section = React.useContext(SectionCtx)!;
  const open = nav.isOpen(section.value);
  return (
    <Primitive.button
      type="button"
      id={`${nav.baseId}-st-${section.value}`}
      aria-expanded={open}
      aria-controls={`${nav.baseId}-sc-${section.value}`}
      data-part="section-trigger"
      data-state={open ? "open" : "closed"}
      {...props}
      ref={ref}
      onClick={composeEventHandlers(props.onClick, () => {
        // In rail mode, clicking a section expands the sidebar first.
        if (nav.collapsed) {
          nav.setCollapsed(false);
          if (!open) nav.toggle(section.value);
        } else nav.toggle(section.value);
      })}
    />
  );
});

export const SideNavSectionContent = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div">>(function SideNavSectionContent(props, ref) {
  const nav = useSideNav("SectionContent");
  const section = React.useContext(SectionCtx)!;
  const open = nav.isOpen(section.value) && !nav.collapsed;
  return (
    <Primitive.div
      role="region"
      id={`${nav.baseId}-sc-${section.value}`}
      aria-labelledby={`${nav.baseId}-st-${section.value}`}
      hidden={!open}
      data-part="section-content"
      data-state={open ? "open" : "closed"}
      {...props}
      ref={ref}
    />
  );
});

export interface SideNavItemProps extends PrimitivePropsWithRef<"a"> {
  active?: boolean;
  /** Text label; used as the accessible name and tooltip when the rail hides labels. */
  label?: string;
}

export const SideNavItem = React.forwardRef<HTMLAnchorElement, SideNavItemProps>(function SideNavItem({ active, label, ...props }, ref) {
  const nav = useSideNav("Item");
  return (
    <Primitive.a
      aria-current={active ? "page" : undefined}
      aria-label={nav.collapsed ? label : undefined}
      title={nav.collapsed ? label : undefined}
      data-part="item"
      data-active={active ? "" : undefined}
      {...props}
      ref={ref}
    />
  );
});

export const SideNavCollapseToggle = React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button">>(function SideNavCollapseToggle(props, ref) {
  const nav = useSideNav("CollapseToggle");
  return (
    <Primitive.button
      type="button"
      aria-pressed={nav.collapsed}
      aria-label={nav.collapsed ? "Expand sidebar" : "Collapse sidebar"}
      data-part="collapse-toggle"
      data-state={nav.collapsed ? "collapsed" : "expanded"}
      {...props}
      ref={ref}
      onClick={composeEventHandlers(props.onClick, () => nav.setCollapsed(!nav.collapsed))}
    />
  );
});

export const useSideNavContext = () => useSideNav("useSideNavContext");

export const SideNav = {
  Root: SideNavRoot,
  Section: SideNavSection,
  SectionTrigger: SideNavSectionTrigger,
  SectionContent: SideNavSectionContent,
  Item: SideNavItem,
  CollapseToggle: SideNavCollapseToggle,
};
