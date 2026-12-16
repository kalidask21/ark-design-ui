/**
 * A tiny observable store. Phase 3 patterns (data views, toasts, overlay manager,
 * command registry) keep their state here so it can live outside React and be
 * read with `useSyncExternalStore`.
 */

export interface Store<S> {
  get(): S;
  set(next: S | ((prev: S) => S)): void;
  subscribe(listener: (state: S, prev: S) => void): () => void;
}

export function createStore<S>(initial: S, equals: (a: S, b: S) => boolean = Object.is): Store<S> {
  let state = initial;
  const listeners = new Set<(state: S, prev: S) => void>();
  return {
    get: () => state,
    set(next) {
      const value = typeof next === "function" ? (next as (prev: S) => S)(state) : next;
      if (equals(value, state)) return;
      const prev = state;
      state = value;
      listeners.forEach((l) => l(state, prev));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

let counter = 0;
/** Unique id for non-React code (React code should use `useId`). */
export function uid(prefix = "ark"): string {
  counter += 1;
  return `${prefix}-${counter.toString(36)}`;
}
