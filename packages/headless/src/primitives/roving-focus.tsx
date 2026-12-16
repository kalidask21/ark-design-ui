import * as React from "react";
import { composeEventHandlers } from "@kalidask/ark-core";
import { Primitive, type PrimitivePropsWithRef } from "./primitive";
import { useControllableState } from "../utils/hooks";

export type Orientation = "horizontal" | "vertical" | "both";
export type Direction = "ltr" | "rtl";

interface RovingContext {
  groupId: string;
  current: string | null;
  setCurrent: (id: string) => void;
  orientation: Orientation;
  dir: Direction;
  loop: boolean;
}
const Ctx = React.createContext<RovingContext | null>(null);

export interface RovingFocusGroupProps extends PrimitivePropsWithRef<"div"> {
  /** Which arrow keys move focus. Default "both". */
  orientation?: Orientation;
  /** Text direction; flips Left/Right. Default "ltr". */
  dir?: Direction;
  /** Wrap from last to first. Default true. */
  loop?: boolean;
  /** Controlled id of the item that is the Tab stop. */
  currentTabStopId?: string | null;
  defaultCurrentTabStopId?: string | null;
  onCurrentTabStopIdChange?: (id: string | null) => void;
}

/**
 * RovingFocusGroup — one Tab stop for a whole group (toolbar, tab list, menu,
 * radio group, grid of cards); arrow keys, Home and End move between items.
 * The group remembers the last focused item, so tabbing back returns there.
 */
export const RovingFocusGroup = React.forwardRef<HTMLDivElement, RovingFocusGroupProps>(function RovingFocusGroup(props, ref) {
  const {
    orientation = "both",
    dir = "ltr",
    loop = true,
    currentTabStopId,
    defaultCurrentTabStopId = null,
    onCurrentTabStopIdChange,
    ...rest
  } = props;
  const groupId = React.useId();
  const [current, setCurrent] = useControllableState<string | null>({
    prop: currentTabStopId,
    defaultProp: defaultCurrentTabStopId,
    onChange: onCurrentTabStopIdChange,
  });
  const nodeRef = React.useRef<HTMLDivElement | null>(null);

  // No tab stop yet (or it was removed): pick the active item, else the first focusable one.
  React.useLayoutEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    const items = getItems(node, groupId);
    if (current && items.some((i) => i.dataset.rovingId === current)) return;
    const preferred = items.find((i) => i.hasAttribute("data-roving-active")) ?? items[0];
    if (preferred?.dataset.rovingId) setCurrent(preferred.dataset.rovingId);
  });

  const value = React.useMemo(
    () => ({ groupId, current, setCurrent: (id: string) => setCurrent(id), orientation, dir, loop }),
    [groupId, current, setCurrent, orientation, dir, loop],
  );

  return (
    <Ctx.Provider value={value}>
      <Primitive.div
        aria-orientation={orientation === "both" ? undefined : orientation}
        dir={dir}
        {...rest}
        ref={(node: HTMLDivElement | null) => {
          nodeRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
      />
    </Ctx.Provider>
  );
});

function getItems(group: ParentNode, groupId: string): HTMLElement[] {
  return Array.from(group.querySelectorAll<HTMLElement>(`[data-roving-group="${CSS.escape(groupId)}"]`)).filter(
    (el) => !el.hasAttribute("data-roving-disabled"),
  );
}

type Intent = "prev" | "next" | "first" | "last";
function intentFor(event: React.KeyboardEvent, orientation: Orientation, dir: Direction): Intent | undefined {
  let key = event.key;
  if (dir === "rtl") key = key === "ArrowLeft" ? "ArrowRight" : key === "ArrowRight" ? "ArrowLeft" : key;
  if (orientation === "vertical" && (key === "ArrowLeft" || key === "ArrowRight")) return undefined;
  if (orientation === "horizontal" && (key === "ArrowUp" || key === "ArrowDown")) return undefined;
  switch (key) {
    case "ArrowLeft":
    case "ArrowUp":
      return "prev";
    case "ArrowRight":
    case "ArrowDown":
      return "next";
    case "Home":
    case "PageUp":
      return "first";
    case "End":
    case "PageDown":
      return "last";
  }
  return undefined;
}

export interface RovingFocusItemProps extends PrimitivePropsWithRef<"span"> {
  /** Stable id; generated if omitted. */
  tabStopId?: string;
  /** Can this item be reached with arrows? Default true. Use false for disabled items. */
  focusable?: boolean;
  /** Preferred initial Tab stop (e.g. the selected tab). */
  active?: boolean;
}

/** An item inside a RovingFocusGroup. Use `asChild` to put the behaviour on your own button. */
export const RovingFocusItem = React.forwardRef<HTMLSpanElement, RovingFocusItemProps>(function RovingFocusItem(props, ref) {
  const { tabStopId, focusable = true, active = false, onFocus, onKeyDown, onMouseDown, ...rest } = props;
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("RovingFocusItem must be used inside a RovingFocusGroup");
  const autoId = React.useId();
  const id = tabStopId ?? autoId;
  const isTabStop = ctx.current === id;

  return (
    <Primitive.span
      tabIndex={isTabStop ? 0 : -1}
      data-roving-group={ctx.groupId}
      data-roving-id={id}
      data-roving-active={active ? "" : undefined}
      data-roving-disabled={focusable ? undefined : ""}
      {...rest}
      ref={ref}
      onMouseDown={composeEventHandlers(onMouseDown, (event: React.MouseEvent) => {
        // Unfocusable items shouldn't steal focus on click.
        if (!focusable) event.preventDefault();
      })}
      onFocus={composeEventHandlers(onFocus, () => {
        if (focusable) ctx.setCurrent(id);
      })}
      onKeyDown={composeEventHandlers(onKeyDown, (event: React.KeyboardEvent<HTMLElement>) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const intent = intentFor(event, ctx.orientation, ctx.dir);
        if (!intent) return;
        // Group ids are unique (useId), so the whole document is a safe search root,
        // and it still finds items rendered through portals.
        const items = getItems(event.currentTarget.ownerDocument, ctx.groupId);
        if (items.length === 0) return;
        const index = items.indexOf(event.currentTarget);
        let next: HTMLElement | undefined;
        if (intent === "first") next = items[0];
        else if (intent === "last") next = items[items.length - 1];
        else {
          const step = intent === "next" ? 1 : -1;
          const target = index + step;
          next = ctx.loop ? items[(target + items.length) % items.length] : items[Math.min(Math.max(target, 0), items.length - 1)];
        }
        event.preventDefault();
        next?.focus();
      })}
    />
  );
});
