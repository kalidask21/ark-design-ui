import * as React from "react";
import { SiteHeader, SiteFooter, CartDrawer, CartProvider, IconButton, HeartIcon, ChatWidget, createDemoAdapter, type NavEntry, type CartLine } from "@kalidask/ark-ui";

const chatAdapter = createDemoAdapter();
import { ProductArt, COLORS, product, type ArtKind } from "./fixtures";

export const NAV: NavEntry[] = [
  { label: "New", href: "#new" },
  {
    label: "Women",
    columns: [
      { title: "Featured", links: [{ label: "New arrivals", href: "#w-new" }, { label: "Bestsellers", href: "#w-best" }, { label: "The Daybreak edit", href: "#w-daybreak" }] },
      { title: "Clothing", links: [{ label: "Leggings", href: "#w-leggings" }, { label: "Sports bras", href: "#w-bras" }, { label: "Tops", href: "#w-tops" }, { label: "Hoodies", href: "#w-hoodies" }, { label: "Jackets", href: "#w-jackets" }] },
      { title: "Shoes", links: [{ label: "Running", href: "#w-run" }, { label: "Training", href: "#w-train" }, { label: "Trail", href: "#w-trail" }] },
    ],
    feature: <div style={{ aspectRatio: "4 / 5" }}><ProductArt kind="legging" color={COLORS["Deep sage"]!} /></div>,
  },
  {
    label: "Men",
    columns: [
      { title: "Featured", links: [{ label: "New arrivals", href: "#m-new" }, { label: "Bestsellers", href: "#m-best" }] },
      { title: "Clothing", links: [{ label: "Shorts", href: "#m-shorts" }, { label: "Pants", href: "#m-pants" }, { label: "Tops", href: "#m-tops" }, { label: "Jackets", href: "#m-jackets" }] },
      { title: "Shoes", links: [{ label: "Running", href: "#m-run" }, { label: "Trail", href: "#m-trail" }] },
    ],
  },
  { label: "Accessories", columns: [{ title: "Shop", links: [{ label: "Bags", href: "#bags" }, { label: "Hats", href: "#hats" }, { label: "Socks", href: "#socks" }] }] },
  { label: "Sale", href: "#sale" },
];

export const FOOTER = [
  { title: "Help", links: [{ label: "Order status", href: "#status" }, { label: "Shipping", href: "#shipping" }, { label: "Returns", href: "#returns" }, { label: "Size guides", href: "#sizes" }] },
  { title: "Company", links: [{ label: "About us", href: "#about" }, { label: "Careers", href: "#careers" }, { label: "Sustainability", href: "#sustain" }] },
  { title: "Community", links: [{ label: "Run club", href: "#run-club" }, { label: "Ambassadors", href: "#ambassadors" }, { label: "Events", href: "#events" }] },
];

export const Logo = () => <span className="sb-logo" aria-label="Ark home">Ark</span>;

export function lineImage(line: CartLine) {
  const kind = (line.meta?.kind as ArtKind) ?? "tank";
  const color = (line.meta?.color as string) ?? "Black";
  return <ProductArt kind={kind} color={COLORS[color] ?? color} />;
}

export const SAMPLE_LINES: CartLine[] = [
  { id: "stride-black-m", title: "Stride 7/8 legging", variantTitle: "Black / M", price: 9800, quantity: 1, maxQuantity: 2, meta: { kind: "legging", color: "Black" } },
  { id: "tempo-volcanic-s", title: "Tempo running tank", variantTitle: "Volcanic / S", price: 4800, compareAt: 6400, quantity: 2, maxQuantity: 5, meta: { kind: "tank", color: "Volcanic" } },
];

/** Header + footer + a working bag around a page. */
export function StoreShell({ children, lines = [] as CartLine[] }: { children: React.ReactNode; lines?: CartLine[] }) {
  return (
    <CartProvider defaultLines={lines}>
      <SiteHeader
        logo={<Logo />}
        homeHref="#"
        nav={NAV}
        announcements={["Free shipping on orders over $75", <>Members get early access to new drops. <a href="#join">Join free</a></>, "Free returns within 30 days"]}
        onSearch={() => {}}
        actions={
          <>
            <IconButton label="Favourites"><HeartIcon /></IconButton>
            <CartDrawer freeShippingThreshold={7500} renderImage={lineImage} />
          </>
        }
      />
      <main id="main">{children}</main>
      <SiteFooter
        columns={FOOTER}
        onSubscribe={async () => {
          await new Promise((r) => setTimeout(r, 600));
        }}
        legal={<><span>© 2026 Ark Movement, Inc.</span><a href="#privacy">Privacy</a><a href="#terms">Terms</a><a href="#cookies">Cookie settings</a></>}
      />
      <ChatWidget adapter={chatAdapter} title="Ask us anything" subtitle="Usually replies in seconds" suggestions={["Which size should I get?", "How do returns work?"]} />
    </CartProvider>
  );
}

export { product };
