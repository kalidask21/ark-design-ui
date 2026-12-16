import * as React from "react";
import { Primitive, type PrimitivePropsWithRef } from "@kalidask/ark-headless";

const Ctx = React.createContext<{ titleId: string } | null>(null);
const useCard = (part: string) => {
  const c = React.useContext(Ctx);
  if (!c) throw new Error(`<ProductCard.${part}> must be inside <ProductCard.Root>`);
  return c;
};

/**
 * ProductCard — a whole card that opens the product, with buttons (quick add,
 * wishlist) that still work. One real link holds the title; CSS stretches it over the
 * card, so screen readers hear one link instead of a card-sized blob.
 *
 * Required CSS: `[data-part="product-card"] { position: relative }`,
 * `[data-part="link"]::after { content: ""; position: absolute; inset: 0 }`,
 * `[data-part="actions"] { position: relative; z-index: 1 }`.
 */
export const ProductCardRoot = React.forwardRef<HTMLElement, PrimitivePropsWithRef<"article">>(function ProductCardRoot(props, ref) {
  const titleId = React.useId();
  return (
    <Ctx.Provider value={{ titleId }}>
      <Primitive.article aria-labelledby={titleId} data-part="product-card" {...props} ref={ref} />
    </Ctx.Provider>
  );
});

export const ProductCardMedia = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div">>(function ProductCardMedia(props, ref) {
  return <Primitive.div data-part="media" {...props} ref={ref} />;
});

export interface ProductCardTitleProps extends PrimitivePropsWithRef<"h3"> {
  /** Heading level, so cards fit the page outline: 2 under the page h1, 3 under a section h2. Default 3. */
  level?: 2 | 3 | 4;
}

/** The heading. Put <ProductCard.Link> inside it. */
export const ProductCardTitle = React.forwardRef<HTMLHeadingElement, ProductCardTitleProps>(function ProductCardTitle({ level = 3, ...props }, ref) {
  const c = useCard("Title");
  const H = level === 2 ? Primitive.h2 : level === 4 ? Primitive.h4 : Primitive.h3;
  return <H id={c.titleId} data-part="title" {...props} ref={ref} />;
});

export const ProductCardLink = React.forwardRef<HTMLAnchorElement, PrimitivePropsWithRef<"a">>(function ProductCardLink(props, ref) {
  useCard("Link");
  return <Primitive.a data-part="link" {...props} ref={ref} />;
});

/** Buttons that sit above the stretched link. */
export const ProductCardActions = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div">>(function ProductCardActions(props, ref) {
  return <Primitive.div data-part="actions" {...props} ref={ref} />;
});

export const ProductCard = { Root: ProductCardRoot, Media: ProductCardMedia, Title: ProductCardTitle, Link: ProductCardLink, Actions: ProductCardActions };
