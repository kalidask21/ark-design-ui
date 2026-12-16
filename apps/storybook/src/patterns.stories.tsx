import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, screen } from "storybook/test";
import { Sheet } from "@kalidask/ark-headless";
import {
  Hero, Button, IconButton, CategoryTile, ProductRail, ProductTile, Gallery, StarRating, Price, ColorPicker, SizePicker, Accordion, AccordionItem,
  Badge, Select, FilterPanel, ActiveFilters, FilterIcon, CloseIcon, VariantPicker, useVariantSelection, useCart, useProductFilters, formatMoney,
} from "@kalidask/ark-ui";
import { PRODUCTS, COLORS, ProductArt, tileProps, art, optionsFor, variantsFor, type Product } from "./fixtures";
import { StoreShell, product } from "./site";

const meta: Meta = { title: "Patterns", parameters: { layout: "fullscreen" }, tags: ["!autodocs"] };
export default meta;

/* ---------- Home ---------- */
export const Home: StoryObj = {
  render: () => (
    <StoreShell>
      <div className="sb-page">
        <Hero
          tone="dark"
          media={
            <div className="sb-hero-scene" style={{ background: "linear-gradient(160deg, #c9d3d8 0%, #e9ecee 60%, #f4f4f2 100%)" }}>
              <ProductArt kind="jacket" color={COLORS.Olive!} plate="transparent" />
              <ProductArt kind="legging" color={COLORS.Black!} plate="transparent" />
              <ProductArt kind="shoe" color={COLORS.Volcanic!} plate="transparent" />
            </div>
          }
          title="Made for the long run"
          body="Lightweight layers that breathe on mile one and still feel good on mile twenty."
          actions={<><Button>Shop running</Button><Button variant="outline">Shop trail</Button></>}
        />
        <section className="sb-section" aria-labelledby="cat-title">
          <h2 id="cat-title" className="sb-section-title">Shop by category</h2>
          <div className="sb-categories">
            <CategoryTile href="#leggings" label="Leggings" media={art(product("stride"), "Deep sage")} />
            <CategoryTile href="#hoodies" label="Hoodies" media={art(product("daybreak"), "Bone")} />
            <CategoryTile href="#shoes" label="Shoes" media={art(product("pace"))} />
            <CategoryTile href="#bags" label="Bags" media={art(product("studio"), "Black")} />
          </div>
        </section>
        <div className="sb-section">
          <ProductRail title="Bestsellers" action={<a href="#best" className="ark-link-btn">Shop all</a>}>
            {PRODUCTS.map((p) => <ProductTile key={p.id} {...tileProps(p)} />)}
          </ProductRail>
        </div>
        <div className="sb-split">
          <Hero layout="stacked" media={<ProductArt kind="bra" color={COLORS["Rose clay"]!} plate="#ecdcd6" />} title="Studio to street" body="Support that moves with you." actions={<Button variant="outline">Shop yoga</Button>} ratio="4 / 5" />
          <Hero layout="stacked" media={<ProductArt kind="hoodie" color={COLORS["Slate blue"]!} plate="#d9dee5" />} title="Rest days, sorted" body="Brushed fleece in three new colours." actions={<Button variant="outline">Shop lounge</Button>} ratio="4 / 5" />
        </div>
      </div>
    </StoreShell>
  ),
};

/* ---------- Listing ---------- */
type F = "category" | "activity" | "color" | "size";
const SORTS = {
  featured: { label: "Featured", compare: () => 0 },
  new: { label: "Newest", compare: (a: Product, b: Product) => Number(!!b.highlight) - Number(!!a.highlight) },
  low: { label: "Price: low to high", compare: (a: Product, b: Product) => a.price - b.price },
  high: { label: "Price: high to low", compare: (a: Product, b: Product) => b.price - a.price },
  rating: { label: "Top rated", compare: (a: Product, b: Product) => b.rating - a.rating },
};

function ListingPage() {
  const filters = useProductFilters<Product, F, keyof typeof SORTS>({
    items: PRODUCTS,
    facets: {
      category: { label: "Category", getValue: (p) => p.category },
      activity: { label: "Activity", getValue: (p) => p.activity },
      color: { label: "Colour", getValue: (p) => p.colors },
      size: { label: "Size", getValue: (p) => p.sizes, order: ["XS", "S", "M", "L", "XL"] },
    },
    sorts: SORTS,
    defaultSort: "featured",
    getPrice: (p) => p.price,
  });
  const [favs, setFavs] = React.useState<string[]>([]);
  const cart = useCart();
  const panel = <FilterPanel filters={filters} swatches={{ color: COLORS }} defaultOpen={["category", "color"]} hideEmpty />;
  return (
    <>
      <div className="sb-plp__head">
        <h1 className="sb-plp__title">
          All products <span>({filters.results.length})</span>
        </h1>
        <div className="sb-plp__tools">
          <Sheet.Root>
            <Sheet.Trigger asChild>
              <Button variant="outline" size="sm" className="sb-plp__mobile-filter" iconEnd={<FilterIcon size={18} />}>Filter</Button>
            </Sheet.Trigger>
            <Sheet.Portal>
              <Sheet.Overlay className="ark-overlay" />
              <Sheet.Content side="right" className="ark-drawer">
                <div className="ark-drawer__head">
                  <Sheet.Title className="ark-drawer__title">Filter</Sheet.Title>
                  <Sheet.Close asChild><IconButton label="Close filters"><CloseIcon /></IconButton></Sheet.Close>
                </div>
                <div className="sb-filter-sheet">{panel}</div>
                <div className="ark-drawer__foot">
                  <Sheet.Close asChild><Button fullWidth>Show {filters.results.length} results</Button></Sheet.Close>
                </div>
              </Sheet.Content>
            </Sheet.Portal>
          </Sheet.Root>
          <Select label="Sort by" hideLabel value={filters.sort} onChange={(e) => filters.setSort(e.target.value as keyof typeof SORTS)}>
            {filters.sortOptions.map((o) => <option key={o.key} value={o.key}>Sort by: {o.label}</option>)}
          </Select>
        </div>
      </div>
      <div className="sb-plp">
        <aside className="sb-plp__rail" aria-label="Filters">{panel}</aside>
        <div className="sb-plp__results">
          <ActiveFilters filters={filters} />
          {filters.results.length ? (
            <div className="sb-grid">
              {filters.results.map((p) => (
                <ProductTile
                  key={p.id}
                  {...tileProps(p)}
                  headingLevel={2}
                  favourite={favs.includes(p.id)}
                  onFavouriteChange={(on) => setFavs((f) => (on ? [...f, p.id] : f.filter((x) => x !== p.id)))}
                  onQuickAdd={() => cart.add({ id: `${p.id}-${p.colors[0]}-${p.sizes[1] ?? p.sizes[0]}`, title: p.title, variantTitle: `${p.colors[0]} / ${p.sizes[1] ?? p.sizes[0]}`, price: p.price, compareAt: p.compareAt, meta: { kind: p.kind, color: p.colors[0] } })}
                />
              ))}
            </div>
          ) : (
            <div className="sb-plp__empty">
              <p>Nothing matches these filters. Remove one or start again.</p>
              <Button variant="outline" onClick={() => filters.clear()}>Clear all filters</Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export const Listing: StoryObj = {
  render: () => <StoreShell><ListingPage /></StoreShell>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Quick add Tempo running tank" }));
    await expect(c.getByRole("button", { name: "Bag, 1 item" })).toBeInTheDocument();
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Sort by" }), "low");
    const first = c.getAllByRole("article")[0]!;
    await expect(first).toHaveAccessibleName("Everyday cap");
  },
};

/* ---------- Product ---------- */
function ProductPage({ p }: { p: Product }) {
  const cart = useCart();
  const sel = useVariantSelection({ options: optionsFor(p), variants: variantsFor(p), defaultSelected: { Color: p.colors[0] } });
  const [error, setError] = React.useState(false);
  const [added, setAdded] = React.useState(false);
  const color = sel.selected.Color ?? p.colors[0]!;
  const images = [
    { node: art(p, color), label: `${p.title}, ${color}, front` },
    { node: art(p, color, "back"), label: `${p.title}, ${color}, back` },
    { node: art(p, color, "detail"), label: `${p.title}, ${color}, detail` },
    { node: <ProductArt kind={p.kind} color={COLORS[color]!} plate="#e4e7ea" />, label: `${p.title}, ${color}, in natural light` },
  ];
  const stock = sel.variant?.stock;
  const add = () => {
    if (!sel.selected.Size) return setError(true);
    if (!sel.variant || !sel.available) return;
    cart.add({ id: sel.variant.id, title: p.title, variantTitle: `${color} / ${sel.selected.Size}`, price: p.price, compareAt: p.compareAt, maxQuantity: stock, meta: { kind: p.kind, color } });
    setAdded(true);
  };
  return (
    <>
      <div className="sb-pdp">
        <Gallery layout="grid" images={images} />
        <div className="sb-pdp__buy">
          <div>
            {p.highlight ? <Badge variant="text" tone={p.highlight.tone}>{p.highlight.label}</Badge> : null}
            <h1 className="sb-pdp__title">{p.title}</h1>
            <p className="sb-pdp__subtitle">{p.subtitle}</p>
          </div>
          <div className="sb-stack" style={{ gap: 8 }}>
            <Price amount={p.price} compareAt={p.compareAt} size="lg" showDiscount />
            <StarRating value={p.rating} count={p.reviews} showValue href="#reviews" />
          </div>
          <VariantPicker.Provider state={sel}>
            <ColorPicker appearance="tile" colors={p.colors.map((c) => ({ value: c, swatch: COLORS[c]!, image: art(p, c) }))} />
            <SizePicker
              sizes={p.sizes}
              action={<a href="#size-guide" className="ark-link-btn">Size guide</a>}
              error={error && !sel.selected.Size ? "Select a size." : undefined}
              note={stock !== undefined && stock > 0 && stock < 5 ? <span className="sb-pdp__stock">Only {stock} left in {sel.selected.Size}</span> : sel.variant && !sel.available ? "Sold out in this size. Try another colour." : undefined}
            />
          </VariantPicker.Provider>
          <div className="sb-pdp__cta">
            <Button size="lg" fullWidth onClick={add} disabled={!!sel.variant && !sel.available}>
              {sel.variant && !sel.available ? "Sold out" : "Add to bag"}
            </Button>
            <Button size="lg" variant="outline" fullWidth>Favourite</Button>
            <p className="sb-label" role="status">{added ? `Added to your bag. Subtotal ${formatMoney(cart.subtotal)}.` : ""}</p>
          </div>
          <Accordion>
            <AccordionItem title="Details">
              <p>Four-way stretch fabric with a soft, brushed feel. High rise, hidden waistband pocket, flat seams that don't rub.</p>
            </AccordionItem>
            <AccordionItem title="Fit">
              <p>Snug fit. If you're between sizes, size up.</p>
            </AccordionItem>
            <AccordionItem title="Free shipping and returns">
              <p>Free standard shipping on orders over $75. Free returns within 30 days.</p>
            </AccordionItem>
            <AccordionItem title="Reviews" meta={`${p.rating.toFixed(1)} (${p.reviews.toLocaleString()})`} id="reviews">
              <StarRating value={p.rating} count={p.reviews} showValue size={20} />
            </AccordionItem>
          </Accordion>
        </div>
      </div>
      <div className="sb-section" style={{ marginTop: 80 }}>
        <ProductRail title="Wear it with">
          {PRODUCTS.filter((x) => x.id !== p.id).map((x) => <ProductTile key={x.id} {...tileProps(x)} />)}
        </ProductRail>
      </div>
    </>
  );
}

export const ProductDetail: StoryObj = {
  name: "Product page",
  render: () => <StoreShell><ProductPage p={product("stride")} /></StoreShell>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Add to bag" }));
    await expect(c.getByText("Select a size.")).toBeInTheDocument();
    await userEvent.click(c.getByRole("radio", { name: "M" }));
    await expect(c.getByText("Only 2 left in M")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Add to bag" }));
    await expect(c.getByRole("button", { name: "Bag, 1 item" })).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Bag, 1 item" }));
    await expect(await screen.findByRole("dialog", { name: "Bag (1)" })).toBeInTheDocument();
  },
};

export const ShoePage: StoryObj = { name: "Product page: shoe", render: () => <StoreShell><ProductPage p={product("pace")} /></StoreShell> };
