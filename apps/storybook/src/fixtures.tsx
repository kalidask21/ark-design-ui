import * as React from "react";
import type { ProductOption, ProductVariant } from "@kalidask/ark-commerce";

/* Placeholder product art: flat garment silhouettes on a studio-grey plate.
   Swap for real photography: every component takes a ReactNode for its image. */
export type ArtKind = "legging" | "hoodie" | "tank" | "bra" | "shoe" | "jacket" | "tote" | "cap" | "short" | "pant";

const SHAPES: Record<ArtKind, React.ReactNode> = {
  legging: (
    <>
      <path d="M140 70h120l6 34-4 96-12 250h-40l-8-226h-4l-8 226h-40L138 200l-4-96z" />
      <path d="M140 70h120l3 18H137z" opacity=".18" fill="#000" />
    </>
  ),
  pant: (
    <>
      <path d="M140 70h120l8 120 22 260h-62l-26-230-26 230h-62l22-260z" />
      <path d="M140 70h120l2 20H138z" opacity=".18" fill="#000" />
    </>
  ),
  short: (
    <>
      <path d="M130 150h140l20 190h-74l-16-110-16 110h-74z" />
      <path d="M130 150h140l2 20H128z" opacity=".18" fill="#000" />
    </>
  ),
  hoodie: (
    <>
      <path d="M160 92c10-30 70-30 80 0l60 26c18 8 30 24 34 44l30 168-44 10-30-140v240H110V200L80 340l-44-10 30-168c4-20 16-36 34-44z" />
      <path d="M160 92c0 40 80 40 80 0-14-34-66-34-80 0z" opacity=".22" fill="#000" />
      <path d="M150 330h100l10 60H140z" opacity=".1" fill="#000" />
    </>
  ),
  jacket: (
    <>
      <path d="M168 84h64l70 34c18 8 28 24 32 44l28 172-44 8-28-140v238H106V202L78 342l-44-8 28-172c4-20 14-36 32-44z" />
      <path d="M198 84h4v356h-4z" opacity=".35" fill="#000" />
      <path d="M168 84l32 40 32-40" fill="none" stroke="#000" strokeOpacity=".25" strokeWidth="6" />
    </>
  ),
  tank: (
    <>
      <path d="M150 70c14 40 86 40 100 0h18l6 74c18 14 24 32 24 52l-8 244H110l-8-244c0-20 6-38 24-52l6-74z" />
      <path d="M110 380h180l2 60H108z" opacity=".1" fill="#000" />
    </>
  ),
  bra: (
    <>
      <path d="M140 90h14l20 90c16 10 36 10 52 0l20-90h14l14 110 6 96c-56 22-144 22-200 0l6-96z" />
      <path d="M100 270c56 22 144 22 200 0l2 26c-56 22-148 22-204 0z" opacity=".2" fill="#000" />
    </>
  ),
  shoe: (
    <>
      <path d="M48 330c0-40 18-70 60-80l70-12c30-28 62-44 92-30l40 40c26 22 46 40 52 82v20H48z" />
      <path d="M44 350h320v26c0 8-6 14-14 14H58c-8 0-14-6-14-14z" fill="#fff" opacity=".85" />
      <path d="M190 248l20 40M216 236l20 40M242 228l18 36" stroke="#fff" strokeOpacity=".7" strokeWidth="6" strokeLinecap="round" fill="none" />
    </>
  ),
  tote: (
    <>
      <path d="M150 190c0-80 100-80 100 0" fill="none" stroke="currentColor" strokeWidth="14" />
      <path d="M100 190h200l16 250H84z" />
      <path d="M100 190h200l2 26H98z" opacity=".15" fill="#000" />
    </>
  ),
  cap: (
    <>
      <path d="M96 310c0-80 44-120 104-120s104 40 104 120z" />
      <path d="M200 300h150c22 0 26 24 6 30l-156 8z" opacity=".85" />
      <circle cx="200" cy="192" r="8" opacity=".4" fill="#000" />
    </>
  ),
};

export interface ArtProps {
  kind: ArtKind;
  color: string;
  /** Plate colour. Default studio grey. */
  plate?: string;
  /** "back" mirrors the art; "detail" crops in. */
  view?: "front" | "back" | "detail";
  label?: string;
}

export function ProductArt({ kind, color, plate = "var(--ark-surface)", view = "front", label }: ArtProps) {
  const viewBox = view === "detail" ? "100 140 200 250" : "0 0 400 500";
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ display: "block", width: "100%", height: "100%", background: plate }}>
      <ellipse cx="200" cy="460" rx="130" ry="10" fill="#000" opacity=".06" />
      <g fill={color} color={color} stroke="rgb(0 0 0 / 0.14)" strokeWidth={1.5} transform={view === "back" ? "translate(400 0) scale(-1 1)" : undefined}>
        {SHAPES[kind]}
      </g>
    </svg>
  );
}

/* ---------- catalogue ---------- */
export const COLORS: Record<string, string> = {
  Black: "#111214",
  "Deep sage": "#5d6b57",
  Mocha: "#7a5b4a",
  "Heather grey": "#a9abad",
  Bone: "#e6dfd3",
  "Slate blue": "#55667e",
  White: "#f7f7f5",
  "Rose clay": "#c48b7f",
  Navy: "#1f2a44",
  Volcanic: "#c2412d",
  Olive: "#6b6a3c",
};

export interface Product {
  id: string;
  title: string;
  subtitle: string;
  kind: ArtKind;
  category: "Leggings" | "Hoodies" | "Tops" | "Bras" | "Shoes" | "Jackets" | "Accessories" | "Shorts" | "Pants";
  activity: ("Yoga" | "Run" | "Train" | "Lounge" | "Hike")[];
  price: number;
  compareAt?: number;
  colors: string[];
  sizes: string[];
  rating: number;
  reviews: number;
  highlight?: { label: string; tone?: "sale" | "new" | "member" | "success" };
  /** Variant ids that are sold out: "Color/Size". */
  soldOut?: string[];
  /** Low stock: "Color/Size" → units */
  low?: Record<string, number>;
}

const APPAREL = ["XS", "S", "M", "L", "XL"];
const SHOES = ["6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10", "11"];

export const PRODUCTS: Product[] = [
  { id: "stride", title: "Stride 7/8 legging", subtitle: "Women's high-rise training legging", kind: "legging", category: "Leggings", activity: ["Train", "Yoga"], price: 9800, colors: ["Black", "Deep sage", "Mocha", "Heather grey", "Navy"], sizes: APPAREL, rating: 4.7, reviews: 2318, highlight: { label: "Bestseller", tone: "new" }, soldOut: ["Deep sage/XS", "Mocha/XL", "Black/S"], low: { "Black/M": 2 } },
  { id: "daybreak", title: "Daybreak oversized hoodie", subtitle: "Brushed fleece, relaxed fit", kind: "hoodie", category: "Hoodies", activity: ["Lounge"], price: 11800, colors: ["Bone", "Black", "Slate blue"], sizes: APPAREL, rating: 4.8, reviews: 940 },
  { id: "tempo", title: "Tempo running tank", subtitle: "Women's lightweight mesh tank", kind: "tank", category: "Tops", activity: ["Run"], price: 4800, compareAt: 6400, colors: ["White", "Volcanic", "Black"], sizes: APPAREL, rating: 4.4, reviews: 312, highlight: { label: "Sale", tone: "sale" } },
  { id: "lift", title: "Lift support bra", subtitle: "Medium support, removable cups", kind: "bra", category: "Bras", activity: ["Train", "Yoga"], price: 6800, colors: ["Rose clay", "Black", "Deep sage"], sizes: APPAREL, rating: 4.6, reviews: 1204, soldOut: ["Rose clay/M"] },
  { id: "pace", title: "Pace road runner", subtitle: "Women's road running shoe", kind: "shoe", category: "Shoes", activity: ["Run"], price: 14000, colors: ["Volcanic", "White", "Black"], sizes: SHOES, rating: 4.5, reviews: 688, highlight: { label: "Just in", tone: "new" }, soldOut: ["Volcanic/6", "Volcanic/11", "White/9"] },
  { id: "field", title: "Field trail jacket", subtitle: "Waterproof 3-layer shell", kind: "jacket", category: "Jackets", activity: ["Hike", "Run"], price: 19800, colors: ["Olive", "Black"], sizes: APPAREL, rating: 4.3, reviews: 156 },
  { id: "studio", title: "Studio tote 18L", subtitle: "Water-repellent canvas", kind: "tote", category: "Accessories", activity: ["Yoga", "Lounge"], price: 7800, colors: ["Bone", "Black"], sizes: ["One size"], rating: 4.9, reviews: 421 },
  { id: "everyday", title: "Everyday cap", subtitle: "Unstructured six-panel", kind: "cap", category: "Accessories", activity: ["Run", "Lounge"], price: 3800, compareAt: 4800, colors: ["Black", "Bone", "Navy", "Olive", "Mocha", "Slate blue"], sizes: ["One size"], rating: 4.2, reviews: 88, highlight: { label: "Member price", tone: "member" } },
  { id: "flare", title: "Cloud flare pant", subtitle: "Buttery soft, 32 in", kind: "pant", category: "Pants", activity: ["Yoga", "Lounge"], price: 10800, colors: ["Mocha", "Black", "Heather grey"], sizes: APPAREL, rating: 4.6, reviews: 509 },
  { id: "reset", title: "Reset 5 in short", subtitle: "Lined training short", kind: "short", category: "Shorts", activity: ["Train", "Run"], price: 5800, colors: ["Navy", "Black", "Deep sage"], sizes: APPAREL, rating: 4.4, reviews: 233, soldOut: ["Navy/S", "Navy/M", "Navy/L", "Navy/XS", "Navy/XL"] },
];

export const product = (id: string) => PRODUCTS.find((p) => p.id === id)!;

export function optionsFor(p: Product): ProductOption[] {
  return [
    { name: "Color", values: p.colors },
    { name: "Size", values: p.sizes },
  ];
}

export function variantsFor(p: Product): ProductVariant[] {
  return p.colors.flatMap((c) =>
    p.sizes.map((s) => {
      const key = `${c}/${s}`;
      return { id: `${p.id}-${c}-${s}`.toLowerCase().replace(/\s+/g, "-"), options: { Color: c, Size: s }, stock: p.soldOut?.includes(key) ? 0 : (p.low?.[key] ?? 12), price: p.price, compareAt: p.compareAt ?? null };
    }),
  );
}

export const art = (p: Product, color = p.colors[0]!, view: ArtProps["view"] = "front") => <ProductArt kind={p.kind} color={COLORS[color] ?? color} view={view} />;

/** Props for <ProductTile> from a catalogue product. */
export function tileProps(p: Product) {
  return {
    href: `#/product/${p.id}`,
    title: p.title,
    subtitle: p.subtitle,
    image: art(p),
    hoverImage: art(p, p.colors[0], "back"),
    price: p.price,
    compareAt: p.compareAt,
    highlight: p.highlight,
    colors: p.colors.map((c) => ({ name: c, swatch: COLORS[c]!, image: art(p, c) })),
  };
}
