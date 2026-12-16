import * as React from "react";
import { Primitive, type PrimitivePropsWithRef, useScrollState, useMediaQuery, composeEventHandlers } from "@kalidask/ark-headless";

export type HeaderState = "top" | "pinned" | "hidden";

export interface UseHeaderOptions {
  /** Slide away on scroll down, come back on scroll up. Default true. */
  hideOnScroll?: boolean;
  /** Don't hide until scrolled past this many px (usually the header height). Default 80. */
  offset?: number;
  /** Force visible (e.g. while a mega menu or search is open). */
  pinned?: boolean;
}

/**
 * The scroll behaviour of a retail header:
 * - `top`: at the very top of the page (style it transparent over a hero)
 * - `pinned`: scrolled, visible (solid background, maybe condensed)
 * - `hidden`: scrolled down, out of the way
 * Never hides while focus is inside it, while `pinned`, or for reduced-motion users.
 */
export function useHeader({ hideOnScroll = true, offset = 80, pinned = false }: UseHeaderOptions = {}) {
  const scroll = useScrollState({ threshold: 4 });
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [focusWithin, setFocusWithin] = React.useState(false);
  let state: HeaderState = scroll.atTop ? "top" : "pinned";
  if (hideOnScroll && !pinned && !focusWithin && !reducedMotion && scroll.direction === "down" && scroll.y > offset) state = "hidden";
  return {
    state,
    scrollY: scroll.y,
    getRootProps: <P extends React.HTMLAttributes<HTMLElement>>(props: P = {} as P) => ({
      ...props,
      "data-part": "header",
      "data-state": state,
      "data-scrolled": scroll.atTop ? undefined : "",
      onFocus: composeEventHandlers(props.onFocus, () => setFocusWithin(true)),
      onBlur: composeEventHandlers(props.onBlur, (e: React.FocusEvent<HTMLElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocusWithin(false);
      }),
    }),
  };
}

export interface HeaderRootProps extends PrimitivePropsWithRef<"header">, UseHeaderOptions {}

/** `<header>` wired to `useHeader`. Style `[data-state="hidden"] { transform: translateY(-100%) }`. */
export const HeaderRoot = React.forwardRef<HTMLElement, HeaderRootProps>(function HeaderRoot({ hideOnScroll, offset, pinned, ...props }, ref) {
  const header = useHeader({ hideOnScroll, offset, pinned });
  return <Primitive.header {...header.getRootProps(props)} ref={ref} />;
});

export const Header = { Root: HeaderRoot };
