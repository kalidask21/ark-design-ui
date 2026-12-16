import * as React from "react";
import { Primitive, type PrimitivePropsWithRef, RovingFocusGroup, RovingFocusItem, type RovingFocusGroupProps, useControllableState, composeEventHandlers } from "@kalidask/ark-headless";

interface GalleryCtx {
  index: number;
  count: number;
  setIndex: (i: number) => void;
  baseId: string;
  loop: boolean;
}
const Ctx = React.createContext<GalleryCtx | null>(null);
const useGallery = (part: string) => {
  const c = React.useContext(Ctx);
  if (!c) throw new Error(`<ProductGallery.${part}> must be inside <ProductGallery.Root>`);
  return c;
};

export interface ProductGalleryRootProps extends PrimitivePropsWithRef<"div"> {
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (i: number) => void;
  /** Number of images. */
  count: number;
  /** Prev on the first image goes to the last. Default true. */
  loop?: boolean;
}

/**
 * ProductGallery — one large image and a strip of thumbnails. Thumbnails are a
 * tab list (arrow keys move and show); ← → also work on the main image, and
 * Prev/Next buttons step through.
 * Styling: [data-part="gallery|viewport|slide|thumbnails|thumbnail|prev|next"], [data-state="active|inactive"].
 */
export const ProductGalleryRoot = React.forwardRef<HTMLDivElement, ProductGalleryRootProps>(function ProductGalleryRoot(props, ref) {
  const { index: indexProp, defaultIndex = 0, onIndexChange, count, loop = true, ...rest } = props;
  const [index, setIndexRaw] = useControllableState({ prop: indexProp, defaultProp: defaultIndex, onChange: onIndexChange });
  const baseId = React.useId();
  const setIndex = React.useCallback((i: number) => setIndexRaw(loop ? (i + count) % count : Math.min(count - 1, Math.max(0, i))), [setIndexRaw, loop, count]);
  const ctx = React.useMemo(() => ({ index: Math.min(index, count - 1), count, setIndex, baseId, loop }), [index, count, setIndex, baseId, loop]);
  return (
    <Ctx.Provider value={ctx}>
      <Primitive.div data-part="gallery" aria-roledescription="gallery" {...rest} ref={ref} />
    </Ctx.Provider>
  );
});

export const ProductGalleryViewport = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div">>(function ProductGalleryViewport(props, ref) {
  const g = useGallery("Viewport");
  return (
    <Primitive.div
      tabIndex={0}
      aria-label={`Image ${g.index + 1} of ${g.count}`}
      aria-live="polite"
      data-part="viewport"
      {...props}
      ref={ref}
      onKeyDown={composeEventHandlers(props.onKeyDown, (e: React.KeyboardEvent) => {
        if (e.key === "ArrowRight") g.setIndex(g.index + 1);
        else if (e.key === "ArrowLeft") g.setIndex(g.index - 1);
        else return;
        e.preventDefault();
      })}
    />
  );
});

export const ProductGallerySlide = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div"> & { index: number }>(function ProductGallerySlide({ index, ...props }, ref) {
  const g = useGallery("Slide");
  const active = g.index === index;
  return (
    <Primitive.div
      role="tabpanel"
      id={`${g.baseId}-slide-${index}`}
      aria-labelledby={`${g.baseId}-thumb-${index}`}
      hidden={!active}
      data-part="slide"
      data-state={active ? "active" : "inactive"}
      {...props}
      ref={ref}
    />
  );
});

export const ProductGalleryThumbnails = React.forwardRef<HTMLDivElement, RovingFocusGroupProps>(function ProductGalleryThumbnails(props, ref) {
  return <RovingFocusGroup role="tablist" aria-label="Product images" orientation="both" data-part="thumbnails" {...props} ref={ref} />;
});

export const ProductGalleryThumbnail = React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button"> & { index: number }>(function ProductGalleryThumbnail({ index, ...props }, ref) {
  const g = useGallery("Thumbnail");
  const active = g.index === index;
  return (
    <RovingFocusItem asChild active={active}>
      <Primitive.button
        type="button"
        role="tab"
        id={`${g.baseId}-thumb-${index}`}
        aria-selected={active}
        aria-controls={`${g.baseId}-slide-${index}`}
        data-part="thumbnail"
        data-state={active ? "active" : "inactive"}
        {...props}
        ref={ref}
        onFocus={composeEventHandlers(props.onFocus, () => g.setIndex(index))}
        onClick={composeEventHandlers(props.onClick, () => g.setIndex(index))}
      />
    </RovingFocusItem>
  );
});

const makeStep = (dir: 1 | -1) =>
  React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button">>(function GalleryStep(props, ref) {
  const g = useGallery(dir > 0 ? "Next" : "Prev");
  const atEdge = !g.loop && (dir > 0 ? g.index >= g.count - 1 : g.index <= 0);
  return (
    <Primitive.button
      type="button"
      aria-label={dir > 0 ? "Next image" : "Previous image"}
      disabled={atEdge}
      data-part={dir > 0 ? "next" : "prev"}
      {...props}
      ref={ref}
      onClick={composeEventHandlers(props.onClick, () => g.setIndex(g.index + dir))}
    />
  );
});
export const ProductGalleryNext = makeStep(1);
export const ProductGalleryPrev = makeStep(-1);

export const useProductGallery = () => useGallery("useProductGallery");

export const ProductGallery = {
  Root: ProductGalleryRoot,
  Viewport: ProductGalleryViewport,
  Slide: ProductGallerySlide,
  Thumbnails: ProductGalleryThumbnails,
  Thumbnail: ProductGalleryThumbnail,
  Prev: ProductGalleryPrev,
  Next: ProductGalleryNext,
};
