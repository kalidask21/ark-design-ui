import * as React from "react";
import { useCallbackRef } from "./hooks";

/** Subscribe to a CSS media query. `defaultValue` is used on the server. */
export function useMediaQuery(query: string, defaultValue = false): boolean {
  const subscribe = React.useCallback(
    (cb: () => void) => {
      if (typeof window === "undefined" || !window.matchMedia) return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener?.("change", cb);
      return () => mql.removeEventListener?.("change", cb);
    },
    [query],
  );
  const get = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(query).matches : defaultValue);
  return React.useSyncExternalStore(subscribe, get, () => defaultValue);
}

export interface ScrollState {
  /** Current scroll offset in px. */
  y: number;
  /** Last movement direction beyond the tolerance. */
  direction: "up" | "down" | null;
  /** y <= threshold */
  atTop: boolean;
}

/**
 * Window (or element) scroll position + direction, rAF-throttled.
 * `tolerance` ignores tiny jitters so a header doesn't flicker.
 */
export function useScrollState({ threshold = 8, tolerance = 6, target }: { threshold?: number; tolerance?: number; target?: HTMLElement | null } = {}): ScrollState {
  const [state, setState] = React.useState<ScrollState>({ y: 0, direction: null, atTop: true });
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const el = target ?? window;
    const read = () => (target ? target.scrollTop : window.scrollY);
    let last = read();
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = read();
      setState((prev) => {
        let direction = prev.direction;
        if (Math.abs(y - last) >= tolerance) {
          direction = y > last ? "down" : "up";
          last = y;
        }
        const atTop = y <= threshold;
        if (prev.y === y && prev.direction === direction && prev.atTop === atTop) return prev;
        return { y, direction, atTop };
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [threshold, tolerance, target]);
  return state;
}

/** Is the element on screen? Falls back to `true` where IntersectionObserver is missing. */
export function useInView<T extends Element>(options: IntersectionObserverInit & { initial?: boolean } = {}) {
  const { initial = false, root, rootMargin, threshold } = options;
  const [node, setNode] = React.useState<T | null>(null);
  const [inView, setInView] = React.useState(initial);
  React.useEffect(() => {
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setInView(!!entry?.isIntersecting), { root, rootMargin, threshold });
    io.observe(node);
    return () => io.disconnect();
  }, [node, root, rootMargin, threshold]);
  return [setNode as (el: T | null) => void, inView] as const;
}

/** useState that survives reloads (localStorage by default). Never throws: private mode etc. fall back to memory. */
export function usePersistentState<T>(key: string, defaultValue: T, storage: () => Storage | undefined = () => (typeof window !== "undefined" ? window.localStorage : undefined)) {
  const [value, setValue] = React.useState<T>(() => {
    try {
      const raw = storage()?.getItem(key);
      return raw == null ? defaultValue : (JSON.parse(raw) as T);
    } catch {
      return defaultValue;
    }
  });
  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          storage()?.setItem(key, JSON.stringify(resolved));
        } catch {
          /* quota / private mode: keep in memory */
        }
        return resolved;
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [value, set] as const;
}

/* Body scroll lock, reference-counted so stacked drawers/modals share it. */
let locks = 0;
let saved: { overflow: string; paddingRight: string } | null = null;
export function useBodyScrollLock(active: boolean) {
  React.useEffect(() => {
    if (!active || typeof document === "undefined") return;
    const body = document.body;
    if (locks === 0) {
      saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
      const gap = window.innerWidth - document.documentElement.clientWidth;
      body.style.overflow = "hidden";
      if (gap > 0) body.style.paddingRight = `${gap}px`; // no layout shift when the scrollbar disappears
    }
    locks += 1;
    return () => {
      locks -= 1;
      if (locks === 0 && saved) {
        body.style.overflow = saved.overflow;
        body.style.paddingRight = saved.paddingRight;
        saved = null;
      }
    };
  }, [active]);
}

/**
 * Hover intent: open after `openDelay`, close after `closeDelay`, and cancel
 * either if the pointer comes back. Stops mega menus flashing open as the
 * cursor passes over them.
 */
export function useHoverIntent({ openDelay = 120, closeDelay = 200, onOpen, onClose }: { openDelay?: number; closeDelay?: number; onOpen: () => void; onClose: () => void }) {
  const timer = React.useRef<number | undefined>(undefined);
  const open = useCallbackRef(onOpen);
  const close = useCallbackRef(onClose);
  const clear = React.useCallback(() => {
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    timer.current = undefined;
  }, []);
  React.useEffect(() => clear, [clear]);
  return React.useMemo(
    () => ({
      enter: (delay = openDelay) => {
        clear();
        if (delay <= 0) open();
        else timer.current = window.setTimeout(open, delay);
      },
      leave: (delay = closeDelay) => {
        clear();
        timer.current = window.setTimeout(close, delay);
      },
      cancel: clear,
    }),
    [openDelay, closeDelay, clear, open, close],
  );
}
