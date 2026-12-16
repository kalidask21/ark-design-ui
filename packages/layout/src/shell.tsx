import * as React from "react";
import { Primitive, type PrimitivePropsWithRef, useControllableState, usePersistentState, composeEventHandlers } from "@kalidask/ark-headless";

/* ------------------------------------------------------------------ AppShell */

interface ShellContext {
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  mainId: string;
}
const ShellCtx = React.createContext<ShellContext | null>(null);
export const useAppShell = () => React.useContext(ShellCtx);

export interface AppShellRootProps extends PrimitivePropsWithRef<"div"> {
  sidebarCollapsed?: boolean;
  defaultSidebarCollapsed?: boolean;
  onSidebarCollapsedChange?: (collapsed: boolean) => void;
  /** Remember the sidebar state across visits under this localStorage key. */
  persistKey?: string;
  /** id given to <AppShell.Main> and targeted by <SkipLink>. Default "main". */
  mainId?: string;
}

/**
 * AppShell — the page frame: header, optional sidebar, main, footer, plus a skip link.
 * Root exposes `data-sidebar="expanded|collapsed"` so CSS grid areas can react.
 */
export const AppShellRoot = React.forwardRef<HTMLDivElement, AppShellRootProps>(function AppShellRoot(props, ref) {
  const { sidebarCollapsed, defaultSidebarCollapsed = false, onSidebarCollapsedChange, persistKey, mainId = "main", ...rest } = props;
  const [persisted, setPersisted] = usePersistentState(persistKey ?? "", defaultSidebarCollapsed, () => (persistKey && typeof window !== "undefined" ? window.localStorage : undefined));
  const [collapsed, setCollapsed] = useControllableState({
    prop: sidebarCollapsed,
    defaultProp: persistKey ? persisted : defaultSidebarCollapsed,
    onChange: (v) => {
      if (persistKey) setPersisted(v);
      onSidebarCollapsedChange?.(v);
    },
  });
  const value = React.useMemo(() => ({ sidebarCollapsed: collapsed, setSidebarCollapsed: setCollapsed, mainId }), [collapsed, setCollapsed, mainId]);
  return (
    <ShellCtx.Provider value={value}>
      <Primitive.div data-part="shell" data-sidebar={collapsed ? "collapsed" : "expanded"} {...rest} ref={ref} />
    </ShellCtx.Provider>
  );
});

export const AppShellSidebar = React.forwardRef<HTMLElement, PrimitivePropsWithRef<"nav">>(function AppShellSidebar(props, ref) {
  const shell = useAppShell();
  return <Primitive.nav data-part="sidebar" data-collapsed={shell?.sidebarCollapsed ? "" : undefined} {...props} ref={ref} />;
});

export const AppShellMain = React.forwardRef<HTMLElement, PrimitivePropsWithRef<"main">>(function AppShellMain(props, ref) {
  const shell = useAppShell();
  // <main> with tabIndex -1 so the skip link can move focus into it.
  return <Primitive.main id={shell?.mainId ?? "main"} tabIndex={-1} data-part="main" {...props} ref={ref} />;
});

export const AppShell = { Root: AppShellRoot, Sidebar: AppShellSidebar, Main: AppShellMain };

/* ------------------------------------------------------------------ SkipLink */

export interface SkipLinkProps extends PrimitivePropsWithRef<"a"> {
  /** id to jump to; defaults to the AppShell main id or "main". */
  targetId?: string;
}

/** First focusable thing on the page: "Skip to content". Style it visible only on :focus. */
export const SkipLink = React.forwardRef<HTMLAnchorElement, SkipLinkProps>(function SkipLink({ targetId, children = "Skip to content", ...props }, ref) {
  const shell = useAppShell();
  const id = targetId ?? shell?.mainId ?? "main";
  return (
    <Primitive.a
      href={`#${id}`}
      data-part="skip-link"
      {...props}
      ref={ref}
      onClick={composeEventHandlers(props.onClick, (event: React.MouseEvent<HTMLAnchorElement>) => {
        const target = event.currentTarget.ownerDocument.getElementById(id);
        if (!target) return;
        event.preventDefault();
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus();
        target.scrollIntoView?.({ block: "start" });
      })}
    >
      {children}
    </Primitive.a>
  );
});
