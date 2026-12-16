import * as React from "react";

/** useLayoutEffect in the browser, useEffect on the server (no SSR warning). */
export const useIsomorphicLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/** A stable function identity that always calls the latest callback. */
export function useCallbackRef<T extends (...args: any[]) => any>(callback: T | undefined): T {
  const ref = React.useRef(callback);
  useIsomorphicLayoutEffect(() => {
    ref.current = callback;
  });
  return React.useMemo(() => ((...args: any[]) => ref.current?.(...args)) as T, []);
}

export interface UseControllableStateOptions<T> {
  /** Controlled value. When defined, the component is controlled. */
  prop?: T | undefined;
  /** Initial value when uncontrolled. */
  defaultProp: T;
  /** Called whenever the value should change, controlled or not. */
  onChange?: ((value: T) => void) | undefined;
}

/**
 * One state hook that works controlled *and* uncontrolled — the reason every
 * headless component accepts both `open` and `defaultOpen` with no extra code.
 */
export function useControllableState<T>({ prop, defaultProp, onChange }: UseControllableStateOptions<T>) {
  const [uncontrolled, setUncontrolled] = React.useState<T>(defaultProp);
  const isControlled = prop !== undefined;
  const value = isControlled ? (prop as T) : uncontrolled;
  const handleChange = useCallbackRef(onChange);
  const valueRef = React.useRef(value);
  valueRef.current = value;

  const setValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (prev: T) => T)(valueRef.current) : next;
      if (Object.is(resolved, valueRef.current)) return;
      if (!isControlled) {
        valueRef.current = resolved;
        setUncontrolled(resolved);
      }
      handleChange(resolved);
    },
    [isControlled, handleChange],
  );

  return [value, setValue] as const;
}

/** Track the previous value of something across renders. */
export function usePrevious<T>(value: T): T | undefined {
  const ref = React.useRef<{ value: T; prev: T | undefined }>({ value, prev: undefined });
  if (ref.current.value !== value) ref.current = { value, prev: ref.current.value };
  return ref.current.prev;
}
