import * as React from "react";
import { Carousel, useCarousel, ProductGallery } from "@kalidask/ark-commerce";
import { cx } from "./cx";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

/* ---------- ProductRail: a titled carousel of tiles ---------- */
export interface ProductRailProps {
  title: React.ReactNode;
  /** "Shop all" link or similar, next to the arrows. */
  action?: React.ReactNode;
  /** Tiles per view at full width. Default 4 (1.3 on phones). */
  perView?: number;
  children: React.ReactNode;
  className?: string;
}
export function ProductRail({ title, action, perView = 4, children, className }: ProductRailProps) {
  const titleId = React.useId();
  const items = React.Children.toArray(children);
  return (
    <Carousel.Root aria-labelledby={titleId} className={cx("ark-rail", className)} style={{ ["--per-view" as string]: perView }}>
      <div className="ark-rail__head">
        <h2 id={titleId} className="ark-rail__title">{title}</h2>
        <div className="ark-rail__controls">
          {action}
          <Carousel.Prev className="ark-round-btn">
            <ChevronLeftIcon size={20} />
          </Carousel.Prev>
          <Carousel.Next className="ark-round-btn">
            <ChevronRightIcon size={20} />
          </Carousel.Next>
        </div>
      </div>
      <Carousel.Viewport className="ark-rail__viewport">
        {items.map((child, i) => (
          <Carousel.Slide key={i} index={i} className="ark-rail__slide">
            {child}
          </Carousel.Slide>
        ))}
      </Carousel.Viewport>
      <RailProgress />
    </Carousel.Root>
  );
}
function RailProgress() {
  const c = useCarousel();
  if (c.pages <= 1) return null;
  return (
    <div className="ark-rail__progress" aria-hidden>
      <span style={{ width: `${100 / c.pages}%`, transform: `translateX(${c.page * 100}%)` }} />
    </div>
  );
}

/* ---------- Gallery ---------- */
export interface GalleryProps {
  images: { node: React.ReactNode; label: string }[];
  /** `thumbs`: one image + a thumbnail rail. `grid`: two-up image grid on desktop, swipe strip on phones. */
  layout?: "thumbs" | "grid";
  index?: number;
  onIndexChange?: (i: number) => void;
  className?: string;
}
export function Gallery({ images, layout = "thumbs", index, onIndexChange, className }: GalleryProps) {
  if (layout === "grid") {
    return (
      <div className={cx("ark-gallery-grid", className)} role="list" aria-label="Product images">
        {images.map((img, i) => (
          <div role="listitem" key={i} className="ark-gallery-grid__cell" aria-label={img.label}>
            {img.node}
          </div>
        ))}
      </div>
    );
  }
  return (
    <ProductGallery.Root count={images.length} index={index} onIndexChange={onIndexChange} className={cx("ark-gallery", className)}>
      <ProductGallery.Thumbnails className="ark-gallery__thumbs">
        {images.map((img, i) => (
          <ProductGallery.Thumbnail key={i} index={i} className="ark-gallery__thumb" aria-label={img.label}>
            {img.node}
          </ProductGallery.Thumbnail>
        ))}
      </ProductGallery.Thumbnails>
      <div className="ark-gallery__stage">
        <ProductGallery.Viewport className="ark-gallery__viewport">
          {images.map((img, i) => (
            <ProductGallery.Slide key={i} index={i} className="ark-gallery__slide">
              {img.node}
            </ProductGallery.Slide>
          ))}
        </ProductGallery.Viewport>
        <div className="ark-gallery__nav">
          <ProductGallery.Prev className="ark-round-btn ark-round-btn--light">
            <ChevronLeftIcon size={20} />
          </ProductGallery.Prev>
          <ProductGallery.Next className="ark-round-btn ark-round-btn--light">
            <ChevronRightIcon size={20} />
          </ProductGallery.Next>
        </div>
      </div>
    </ProductGallery.Root>
  );
}

/* ---------- Hero / promo ---------- */
export interface HeroProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  media: React.ReactNode;
  title: React.ReactNode;
  /** One or two lines under the title. */
  body?: React.ReactNode;
  /** Buttons. */
  actions?: React.ReactNode;
  /** `overlay`: text on the image. `stacked`: image, then text below (keeps type off busy photos). */
  layout?: "overlay" | "stacked";
  align?: "start" | "center";
  /** Text colour on overlay heroes. */
  tone?: "light" | "dark";
  /** Media aspect ratio. Default "16 / 7" (4 / 5 on phones). */
  ratio?: string;
}
export function Hero({ media, title, body, actions, layout = "overlay", align = "start", tone = "light", ratio, className, ...rest }: HeroProps) {
  return (
    <section className={cx("ark-hero", `ark-hero--${layout}`, `ark-hero--${align}`, `ark-hero--${tone}`, className)} {...rest}>
      <div className="ark-hero__media" style={ratio ? { aspectRatio: ratio } : undefined}>
        {media}
      </div>
      <div className="ark-hero__content">
        <h2 className="ark-hero__title">{title}</h2>
        {body ? <p className="ark-hero__body">{body}</p> : null}
        {actions ? <div className="ark-hero__actions">{actions}</div> : null}
      </div>
    </section>
  );
}

/* ---------- Category tiles ---------- */
export interface CategoryTileProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "media"> {
  media: React.ReactNode;
  label: string;
}
export const CategoryTile = React.forwardRef<HTMLAnchorElement, CategoryTileProps>(function CategoryTile({ media, label, className, ...props }, ref) {
  return (
    <a ref={ref} className={cx("ark-category", className)} {...props}>
      <span className="ark-category__media">{media}</span>
      <span className="ark-category__label">{label}</span>
    </a>
  );
});
