import * as React from "react";
import { ProductCard } from "@kalidask/ark-commerce";
import { cx } from "./cx";
import { Badge, type BadgeTone } from "./badge";
import { Price } from "./commerce";
import { HeartIcon, PlusIcon } from "./icons";

export interface TileColor {
  name: string;
  swatch: string;
  /** Image to show while this colour is hovered or focused. */
  image?: React.ReactNode;
}

export interface ProductTileProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  href: string;
  title: string;
  /** "Women's 7/8 leggings" */
  subtitle?: string;
  image: React.ReactNode;
  /** Second image, shown on hover (back view, on-model shot). */
  hoverImage?: React.ReactNode;
  price: number;
  compareAt?: number | null;
  /** Several prices across variants: shows "From". */
  priceFrom?: boolean;
  currency?: string;
  /** Coloured line above the title ("Just in", "Bestseller"). */
  highlight?: { label: string; tone?: BadgeTone };
  /** Tag on the image ("Sold out", "-30%"). */
  tag?: { label: string; tone?: BadgeTone };
  colors?: TileColor[];
  /** Dots to show before "+3". Default 4. */
  maxDots?: number;
  favourite?: boolean;
  onFavouriteChange?: (on: boolean) => void;
  /** Shows a quick add button on the image. */
  onQuickAdd?: () => void;
  /** Image aspect ratio, CSS value. Default "4 / 5". */
  ratio?: string;
  /** Title heading level. Use 2 when tiles sit right under the page h1. Default 3. */
  headingLevel?: 2 | 3 | 4;
}

/**
 * The listing tile: full-bleed image, tight text underneath, colour dots that
 * preview the colour on hover, and favourite / quick add that don't open the product.
 */
export const ProductTile = React.forwardRef<HTMLElement, ProductTileProps>(function ProductTile(props, ref) {
  const { href, title, subtitle, image, hoverImage, price, compareAt, priceFrom, currency, highlight, tag, colors = [], maxDots = 4, favourite, onFavouriteChange, onQuickAdd, ratio = "4 / 5", headingLevel = 3, className, style, ...rest } = props;
  const [preview, setPreview] = React.useState<number | null>(null);
  const previewImage = preview != null ? colors[preview]?.image : undefined;
  const extra = colors.length - maxDots;
  return (
    <ProductCard.Root ref={ref} className={cx("ark-tile", className)} style={{ ["--ratio" as string]: ratio, ...style }} {...rest}>
      <ProductCard.Media className={cx("ark-tile__media", !!hoverImage && "ark-tile__media--swap")}>
        <div className="ark-tile__img">{previewImage ?? image}</div>
        {hoverImage && !previewImage ? <div className="ark-tile__img ark-tile__img--hover">{hoverImage}</div> : null}
        {tag ? (
          <Badge tone={tag.tone ?? "neutral"} variant="solid" className="ark-tile__tag">
            {tag.label}
          </Badge>
        ) : null}
      </ProductCard.Media>
      <ProductCard.Actions className="ark-tile__actions">
        {onFavouriteChange ? (
          <button type="button" className="ark-tile__fav" aria-pressed={!!favourite} aria-label={`Favourite ${title}`} onClick={() => onFavouriteChange(!favourite)}>
            <HeartIcon size={20} fill={favourite ? "currentColor" : "none"} />
          </button>
        ) : null}
        {onQuickAdd ? (
          <button type="button" className="ark-tile__quick" aria-label={`Quick add ${title}`} onClick={onQuickAdd}>
            <PlusIcon size={18} />
            <span>Quick add</span>
          </button>
        ) : null}
      </ProductCard.Actions>
      <div className="ark-tile__body">
        {highlight ? (
          <Badge tone={highlight.tone ?? "sale"} variant="text" className="ark-tile__highlight">
            {highlight.label}
          </Badge>
        ) : null}
        <ProductCard.Title level={headingLevel} className="ark-tile__title">
          <ProductCard.Link href={href}>{title}</ProductCard.Link>
        </ProductCard.Title>
        {subtitle ? <p className="ark-tile__subtitle">{subtitle}</p> : null}
        {colors.length > 1 ? (
          <ProductCard.Actions className="ark-tile__colors" onMouseLeave={() => setPreview(null)}>
            <ul aria-label={`${colors.length} colours`}>
              {colors.slice(0, maxDots).map((c, i) => (
                <li key={c.name}>
                  <button
                    type="button"
                    className="ark-tile__dot"
                    style={{ background: c.swatch }}
                    aria-label={`Preview ${c.name}`}
                    aria-pressed={preview === i}
                    onMouseEnter={() => setPreview(i)}
                    onFocus={() => setPreview(i)}
                    onBlur={() => setPreview(null)}
                    onClick={() => setPreview(i)}
                  />
                </li>
              ))}
            </ul>
            {extra > 0 ? <span className="ark-tile__more">+{extra}</span> : null}
          </ProductCard.Actions>
        ) : colors.length === 1 ? (
          <p className="ark-tile__subtitle">1 colour</p>
        ) : null}
        <Price amount={price} compareAt={compareAt} from={priceFrom} currency={currency} showDiscount className="ark-tile__price" />
      </div>
    </ProductCard.Root>
  );
});
