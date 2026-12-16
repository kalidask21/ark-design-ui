import * as React from "react";
import { focusFirst, getTabbables, getActiveElement } from "@kalidask/ark-core";
import { Primitive, type PrimitivePropsWithRef } from "./primitive";
import { useComposedRefs } from "../utils/refs";
import { useCallbackRef } from "../utils/hooks";

export interface FocusScopeProps extends PrimitivePropsWithRef<"div"> {
  /** Keep focus inside: Tab wraps, and focus that escapes is pulled back. */
  trapped?: boolean;
  /** Tab from the last element goes to the first (and Shift+Tab back). Implied by `trapped`. */
  loop?: boolean;
  /** On mount, focus `[data-autofocus]`, else the first tabbable, else the scope. Call `preventDefault` to skip. */
  onMountAutoFocus?: (event: Event) => void;
  /** On unmount, focus returns to whatever was focused before. Call `preventDefault` to skip. */
  onUnmountAutoFocus?: (event: Event) => void;
}

/* Only the innermost trapped scope traps; outer ones pause while it is active. */
type ScopeApi = { paused: boolean; pause(): void; resume(): void };
const scopes: ScopeApi[] = [];
const activate = (s: ScopeApi) => {
  scopes[scopes.length - 1]?.pause();
  const i = scopes.indexOf(s);
  if (i >= 0) scopes.splice(i, 1);
  scopes.push(s);
};
const deactivate = (s: ScopeApi) => {
  const i = scopes.indexOf(s);
  if (i >= 0) scopes.splice(i, 1);
  scopes[scopes.length - 1]?.resume();
};

const cancelable = (type: string) => new CustomEvent(type, { cancelable: true, bubbles: false });

/**
 * FocusScope — where keyboard focus is allowed to go. Dialogs, sheets and
 * menus wrap their content in one so Tab can't wander into the page behind.
 */
export const FocusScope = React.forwardRef<HTMLDivElement, FocusScopeProps>(function FocusScope(props, forwardedRef) {
  const { trapped = false, loop = false, onMountAutoFocus, onUnmountAutoFocus, onKeyDown, ...rest } = props;
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);
  const ref = useComposedRefs(forwardedRef, setContainer);
  const lastFocused = React.useRef<HTMLElement | null>(null);
  const onMount = useCallbackRef(onMountAutoFocus);
  const onUnmount = useCallbackRef(onUnmountAutoFocus);
  const scope = React.useRef<ScopeApi>({ paused: false, pause() { this.paused = true; }, resume() { this.paused = false; } }).current;

  // Trap: pull focus back if it lands outside.
  React.useEffect(() => {
    if (!trapped || !container) return;
    const onFocusIn = (event: FocusEvent) => {
      if (scope.paused) return;
      const target = event.target as HTMLElement | null;
      if (target && container.contains(target)) lastFocused.current = target;
      else focusFirst([lastFocused.current, ...getTabbables(container), container]);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (scope.paused) return;
      const next = event.relatedTarget as HTMLElement | null;
      // relatedTarget null = focus went to the body/window: keep it inside.
      if (next === null) return;
      if (!container.contains(next)) focusFirst([lastFocused.current, ...getTabbables(container), container]);
    };
    // If a focused element inside is removed, focus falls to body: bring it back.
    const observer = new MutationObserver(() => {
      if (!scope.paused && getActiveElement(container.ownerDocument) === container.ownerDocument.body) {
        focusFirst([...getTabbables(container), container]);
      }
    });
    container.ownerDocument.addEventListener("focusin", onFocusIn);
    container.ownerDocument.addEventListener("focusout", onFocusOut);
    observer.observe(container, { childList: true, subtree: true });
    return () => {
      container.ownerDocument.removeEventListener("focusin", onFocusIn);
      container.ownerDocument.removeEventListener("focusout", onFocusOut);
      observer.disconnect();
    };
  }, [trapped, container, scope]);

  // Auto-focus on mount, restore on unmount.
  React.useEffect(() => {
    if (!container) return;
    const doc = container.ownerDocument;
    const previous = getActiveElement(doc) as HTMLElement | null;
    activate(scope);
    if (!container.contains(previous)) {
      const event = cancelable("ark.focusScope.mount");
      onMount(event);
      if (!event.defaultPrevented) {
        focusFirst([container.querySelector<HTMLElement>("[data-autofocus]"), ...getTabbables(container), container], { preventScroll: true });
      }
    }
    return () => {
      deactivate(scope);
      const event = cancelable("ark.focusScope.unmount");
      onUnmount(event);
      if (event.defaultPrevented) return;
      // Wait a tick: the scope's DOM may still be being torn down.
      setTimeout(() => {
        const target = previous && previous.isConnected ? previous : doc.body;
        target.focus?.({ preventScroll: true });
      }, 0);
    };
  }, [container, onMount, onUnmount, scope]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || (!loop && !trapped) || scope.paused) return;
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
    const node = event.currentTarget;
    const tabbables = getTabbables(node);
    const first = tabbables[0];
    const last = tabbables[tabbables.length - 1];
    const active = getActiveElement(node.ownerDocument);
    if (!first || !last) {
      if (trapped) event.preventDefault(); // nothing to tab to: stay put
      return;
    }
    if (!event.shiftKey && (active === last || active === node)) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && (active === first || active === node)) {
      event.preventDefault();
      last.focus();
    }
  };

  return <Primitive.div tabIndex={-1} {...rest} ref={ref} onKeyDown={handleKeyDown} />;
});
