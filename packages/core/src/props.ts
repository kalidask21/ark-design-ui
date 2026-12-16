/**
 * Prop merging: the glue that lets headless parts hand props to *your* elements
 * without either side clobbering the other.
 */

type AnyFn = (...args: any[]) => any;
type Props = Record<string, any>;

/**
 * Run the user's handler first; run ours only if theirs didn't call
 * `event.preventDefault()`. This is how consumers opt out of built-in behaviour
 * (e.g. stop a Dialog closing on Escape) without forking the component.
 */
export function composeEventHandlers<E>(
  theirs: ((event: E) => void) | undefined,
  ours: ((event: E) => void) | undefined,
  { checkDefaultPrevented = true }: { checkDefaultPrevented?: boolean } = {},
): (event: E) => void {
  return (event: E) => {
    theirs?.(event);
    if (checkDefaultPrevented && (event as { defaultPrevented?: boolean })?.defaultPrevented) return;
    ours?.(event);
  };
}

/** Join class names, dropping falsy values. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const isHandler = (key: string, value: unknown): value is AnyFn =>
  typeof value === "function" && /^on[A-Z]/.test(key);

/**
 * Merge prop objects left to right.
 * - `on*` handlers are chained (later object runs first, earlier one is skipped if it calls preventDefault)
 * - `className` values are joined
 * - `style` objects are shallow-merged
 * - everything else: the later object wins
 *
 * Convention: pass the component's own props first and the consumer's props last,
 * so the consumer wins and can preventDefault the component's behaviour.
 */
export function mergeProps<T extends Props>(...sources: Array<Props | undefined | null>): T {
  const out: Props = {};
  for (const src of sources) {
    if (!src) continue;
    for (const key of Object.keys(src)) {
      const next = src[key];
      const prev = out[key];
      if (isHandler(key, next) && typeof prev === "function") {
        out[key] = composeEventHandlers(next, prev);
      } else if (key === "className" && prev && next) {
        out[key] = cx(prev, next);
      } else if (key === "style" && prev && next && typeof prev === "object" && typeof next === "object") {
        out[key] = { ...prev, ...next };
      } else if (next !== undefined) {
        out[key] = next;
      }
    }
  }
  return out as T;
}

/**
 * Turn component state into `data-*` attributes, the styling contract:
 * `dataAttrs({ state: "open", disabled: true, highlighted: false })`
 * → `{ "data-state": "open", "data-disabled": "" }`.
 * `true` becomes an empty attribute, `false`/`undefined` are omitted.
 */
export function dataAttrs(attrs: Record<string, string | number | boolean | null | undefined>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    const name = "data-" + k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
    out[name] = v === true ? "" : String(v);
  }
  return out;
}
