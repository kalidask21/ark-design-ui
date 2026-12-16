import * as React from "react";
import { Primitive, type PrimitivePropsWithRef, useComposedRefs, composeEventHandlers, getTabbables } from "@kalidask/ark-headless";

interface CarouselCtx {
  viewport: HTMLDivElement | null;
  setViewport: (n: HTMLDivElement | null) => void;
  canPrev: boolean;
  canNext: boolean;
  page: number;
  pages: number;
  scrollByPage: (dir: 1 | -1) => void;
  scrollToPage: (i: number) => void;
  slideCount: number;
  registerSlide: () => () => void;
}
const Ctx = React.createContext<CarouselCtx | null>(null);
const useCarouselCtx = (part: string) => {
  const c = React.useContext(Ctx);
  if (!c) throw new Error(`<Carousel.${part}> must be inside <Carousel.Root>`);
  return c;
};

/**
 * Carousel — a horizontally scrolling row ("Wear it with", "Recently viewed").
 * Native scroll + CSS scroll-snap does the moving, so touch, trackpad and
 * shift-wheel all work; Prev/Next page by the visible width and disable at the ends.
 * Styling: [data-part="carousel|viewport|slide|prev|next|dot"]. Give the viewport
 * `overflow-x: auto; scroll-snap-type: x mandatory` and slides `scroll-snap-align: start`.
 */
export const CarouselRoot = React.forwardRef<HTMLElement, PrimitivePropsWithRef<"section">>(function CarouselRoot(props, ref) {
  const [viewport, setViewport] = React.useState<HTMLDivElement | null>(null);
  const [state, setState] = React.useState({ canPrev: false, canNext: false, page: 0, pages: 1 });
  const [slideCount, setSlideCount] = React.useState(0);

  const measure = React.useCallback(() => {
    if (!viewport) return;
    const { scrollLeft, clientWidth, scrollWidth } = viewport;
    const pages = clientWidth > 0 ? Math.max(1, Math.ceil(scrollWidth / clientWidth - 0.01)) : 1;
    const atEnd = scrollLeft + clientWidth >= scrollWidth - 1;
    const page = atEnd ? pages - 1 : clientWidth > 0 ? Math.round(scrollLeft / clientWidth) : 0;
    setState((s) => {
      const next = { canPrev: scrollLeft > 1, canNext: !atEnd, page, pages };
      return s.canPrev === next.canPrev && s.canNext === next.canNext && s.page === next.page && s.pages === next.pages ? s : next;
    });
  }, [viewport]);

  React.useLayoutEffect(() => {
    if (!viewport) return;
    measure();
    viewport.addEventListener("scroll", measure, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(viewport);
    return () => {
      viewport.removeEventListener("scroll", measure);
      ro?.disconnect();
    };
  }, [viewport, measure, slideCount]);

  const ctx = React.useMemo<CarouselCtx>(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    return {
      viewport,
      setViewport,
      ...state,
      scrollByPage: (dir) => viewport?.scrollBy?.({ left: dir * viewport.clientWidth, behavior }),
      scrollToPage: (i) => viewport?.scrollTo?.({ left: i * viewport.clientWidth, behavior }),
      slideCount,
      registerSlide: () => {
        setSlideCount((n) => n + 1);
        return () => setSlideCount((n) => n - 1);
      },
    };
  }, [viewport, state, slideCount]);

  return (
    <Ctx.Provider value={ctx}>
      <Primitive.section aria-roledescription="carousel" data-part="carousel" {...props} ref={ref} />
    </Ctx.Provider>
  );
});

export const CarouselViewport = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div">>(function CarouselViewport(props, ref) {
  const c = useCarouselCtx("Viewport");
  const refs = useComposedRefs(ref, c.setViewport);
  // Keyboard users scroll a region by focusing it. When the slides hold links or buttons,
  // tabbing to those scrolls the row already, so only add a Tab stop when there are none.
  const [needsTabStop, setNeedsTabStop] = React.useState(false);
  React.useLayoutEffect(() => {
    if (c.viewport) setNeedsTabStop(getTabbables(c.viewport).length === 0);
  }, [c.viewport, c.slideCount]);
  return <Primitive.div data-part="viewport" tabIndex={needsTabStop ? 0 : undefined} {...props} ref={refs} />;
});

export const CarouselSlide = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div"> & { index: number }>(function CarouselSlide({ index, ...props }, ref) {
  const c = useCarouselCtx("Slide");
  React.useLayoutEffect(() => c.registerSlide(), []); // eslint-disable-line react-hooks/exhaustive-deps
  return <Primitive.div role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${c.slideCount}`} data-part="slide" {...props} ref={ref} />;
});

const makeStep = (dir: 1 | -1) =>
  React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button">>(function CarouselStep(props, ref) {
  const c = useCarouselCtx(dir > 0 ? "Next" : "Prev");
  const enabled = dir > 0 ? c.canNext : c.canPrev;
  return (
    <Primitive.button
      type="button"
      aria-label={dir > 0 ? "Next slides" : "Previous slides"}
      disabled={!enabled}
      data-part={dir > 0 ? "next" : "prev"}
      {...props}
      ref={ref}
      onClick={composeEventHandlers(props.onClick, () => c.scrollByPage(dir))}
    />
  );
});
export const CarouselNext = makeStep(1);
export const CarouselPrev = makeStep(-1);

/** Current page / total pages, for "2 / 4" or a row of dots. */
export function useCarousel() {
  const c = useCarouselCtx("useCarousel");
  return { page: c.page, pages: c.pages, canPrev: c.canPrev, canNext: c.canNext, next: () => c.scrollByPage(1), prev: () => c.scrollByPage(-1), goTo: c.scrollToPage };
}

export const Carousel = { Root: CarouselRoot, Viewport: CarouselViewport, Slide: CarouselSlide, Prev: CarouselPrev, Next: CarouselNext };
