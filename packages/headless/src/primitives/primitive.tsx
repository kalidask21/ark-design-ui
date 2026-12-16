import * as React from "react";
import { Slot } from "./slot";

/**
 * Primitive.<tag> — a plain element that also understands `asChild`.
 * Every headless part is built on one of these, so every part can be swapped
 * for your own component without losing behaviour.
 */
const NODES = [
  "a", "article", "aside", "button", "div", "footer", "form", "h1", "h2", "h3", "h4", "header", "img", "input", "label", "li", "main", "nav", "ol", "p", "section", "span", "ul",
] as const;

type Node = (typeof NODES)[number];

export type PrimitivePropsWithRef<E extends Node> = React.ComponentPropsWithRef<E> & {
  /** Render the single child element instead, merging props and behaviour onto it. */
  asChild?: boolean;
};

type Primitives = { [E in Node]: React.ForwardRefExoticComponent<PrimitivePropsWithRef<E>> };

export const Primitive = NODES.reduce((acc, node) => {
  const Component = React.forwardRef((props: PrimitivePropsWithRef<typeof node>, ref: React.Ref<any>) => {
    const { asChild, ...rest } = props;
    const Comp: any = asChild ? Slot : node;
    return <Comp {...rest} ref={ref} />;
  });
  Component.displayName = `Primitive.${node}`;
  return { ...acc, [node]: Component };
}, {} as Primitives);
