import * as React from "react";
import { useComposedRefs, getElementRef } from "../utils/refs";
import { useIsomorphicLayoutEffect } from "../utils/hooks";

type Status = "mounted" | "exiting" | "unmounted";

function parseDurationMs(value: string): number {
  // "0.2s, 150ms" -> max in ms
  return Math.max(
    0,
    ...value.split(",").map((v) => {
      const n = Number.parseFloat(v);
      if (Number.isNaN(n)) return 0;
      return v.trim().endsWith("ms") ? n : n * 1000;
    }),
  );
}

/** How long the element's current exit animation/transition will take, in ms (0 = none). */
function exitDuration(node: HTMLElement): number {
  const style = node.ownerDocument.defaultView?.getComputedStyle(node);
  if (!style || style.display === "none") return 0;
  const animation = style.animationName && style.animationName !== "none" ? parseDurationMs(style.animationDuration || "0s") + parseDurationMs(style.animationDelay || "0s") : 0;
  const transition = parseDurationMs(style.transitionDuration || "0s") + parseDurationMs(style.transitionDelay || "0s");
  return Math.max(animation, transition);
}

/**
 * Keep an element mounted while it animates out.
 *
 * When `present` turns false the element stays in the DOM (your component renders it
 * with `data-state="closed"`), Presence reads its computed exit animation or
 * transition, and unmounts when it ends. No animation → unmounts immediately.
 * Works with plain CSS keyframes, transitions or Tailwind `animate-*` classes.
 */
export function usePresence(present: boolean) {
  const [status, setStatus] = React.useState<Status>(present ? "mounted" : "unmounted");
  const [node, setNode] = React.useState<HTMLElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (present) setStatus("mounted");
    else setStatus((s) => (s === "unmounted" ? s : "exiting"));
  }, [present]);

  React.useEffect(() => {
    if (status !== "exiting") return;
    if (!node) {
      setStatus("unmounted");
      return;
    }
    const duration = exitDuration(node);
    if (duration === 0) {
      setStatus("unmounted");
      return;
    }
    const done = (event?: Event) => {
      if (event && event.target !== node) return; // ignore bubbling from children
      setStatus("unmounted");
    };
    node.addEventListener("animationend", done);
    node.addEventListener("transitionend", done);
    node.addEventListener("animationcancel", done);
    // Safety net: same-name keyframes or interrupted transitions never fire an end event.
    const timer = window.setTimeout(done, duration + 50);
    return () => {
      node.removeEventListener("animationend", done);
      node.removeEventListener("transitionend", done);
      node.removeEventListener("animationcancel", done);
      window.clearTimeout(timer);
    };
  }, [status, node]);

  // `present` wins immediately: the element mounts in the same render it is asked for,
  // so effects that run "on open" (focusing, measuring) can already see it.
  return { isPresent: present || status !== "unmounted", isExiting: !present && status === "exiting", ref: setNode };
}

export interface PresenceProps {
  present: boolean;
  /** Always render (e.g. to animate with a JS library). */
  forceMount?: boolean;
  children: React.ReactElement | ((state: { present: boolean }) => React.ReactElement);
}

export function Presence({ present, forceMount, children }: PresenceProps) {
  const presence = usePresence(present);
  const child = typeof children === "function" ? children({ present: presence.isPresent }) : React.Children.only(children);
  const ref = useComposedRefs(presence.ref, getElementRef(child) as React.Ref<HTMLElement>);
  const shouldRender = forceMount || presence.isPresent;
  return shouldRender ? React.cloneElement(child, { ref } as Record<string, unknown>) : null;
}
