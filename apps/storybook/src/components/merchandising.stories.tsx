import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { ProductTile, ProductRail, Gallery, Hero, CategoryTile, Button } from "@kalidask/ark-ui";
import { PRODUCTS, product, tileProps, art, ProductArt, COLORS } from "../fixtures";

const meta: Meta = { title: "Components/Merchandising" };
export default meta;

export const Tile: StoryObj<typeof ProductTile> = {
  name: "Product tile",
  args: { ...tileProps(product("stride")), onFavouriteChange: fn(), onQuickAdd: fn() },
  render: function Render(args) {
    const [fav, setFav] = React.useState(false);
    return (
      <div style={{ width: 300 }}>
        <ProductTile {...args} favourite={fav} onFavouriteChange={(v) => { setFav(v); args.onFavouriteChange?.(v); }} />
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByRole("link")).toHaveLength(1);
    const fav = c.getByRole("button", { name: /Favourite/ });
    await userEvent.click(fav);
    await expect(fav).toHaveAttribute("aria-pressed", "true");
    await expect(args.onFavouriteChange).toHaveBeenCalledWith(true);
    await userEvent.hover(c.getByRole("button", { name: "Preview Mocha" }));
  },
};

export const TileStates: StoryObj<typeof ProductTile> = {
  name: "Tile states",
  render: () => (
    <div className="sb-grid">
      <ProductTile {...tileProps(product("tempo"))} tag={{ label: "-25%", tone: "sale" }} />
      <ProductTile {...tileProps(product("everyday"))} />
      <ProductTile {...tileProps(product("reset"))} tag={{ label: "Sold out", tone: "muted" }} highlight={{ label: "Back soon", tone: "member" }} />
      <ProductTile {...tileProps(product("studio"))} colors={[{ name: "Bone", swatch: COLORS.Bone! }]} ratio="1 / 1" />
    </div>
  ),
};

export const Grid: StoryObj = {
  name: "Product grid",
  render: () => (
    <div className="sb-grid">
      {PRODUCTS.map((p) => (
        <ProductTile key={p.id} {...tileProps(p)} onQuickAdd={() => {}} />
      ))}
    </div>
  ),
};

export const Rail: StoryObj<typeof ProductRail> = {
  name: "Product rail",
  render: () => (
    <ProductRail title="Wear it with" action={<a href="#all" className="ark-link-btn">Shop all</a>}>
      {PRODUCTS.map((p) => (
        <ProductTile key={p.id} {...tileProps(p)} />
      ))}
    </ProductRail>
  ),
};

const hoodie = product("daybreak");
const views = (color: string) => [
  { node: art(hoodie, color), label: "Front" },
  { node: art(hoodie, color, "back"), label: "Back" },
  { node: art(hoodie, color, "detail"), label: "Detail" },
  { node: <ProductArt kind="hoodie" color={COLORS[color]!} plate="#dfe3e6" />, label: "In the light" },
];

export const GalleryThumbs: StoryObj<typeof Gallery> = {
  name: "Gallery: thumbnails",
  render: () => <div style={{ maxWidth: 640 }}><Gallery images={views("Slate blue")} /></div>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("tab", { name: "Back" }));
    await expect(c.getByRole("tab", { name: "Back" })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowDown}");
    await expect(c.getByRole("tab", { name: "Detail" })).toHaveAttribute("aria-selected", "true");
  },
};

export const GalleryGrid: StoryObj<typeof Gallery> = {
  name: "Gallery: two-up grid",
  render: () => <div style={{ maxWidth: 900 }}><Gallery layout="grid" images={views("Bone")} /></div>,
};

function Scene() {
  return (
    <div className="sb-hero-scene" style={{ background: "linear-gradient(160deg, #c9d3d8 0%, #e9ecee 60%, #f4f4f2 100%)" }}>
      <ProductArt kind="hoodie" color={COLORS["Slate blue"]!} plate="transparent" />
      <ProductArt kind="legging" color={COLORS.Black!} plate="transparent" />
      <ProductArt kind="shoe" color={COLORS.Volcanic!} plate="transparent" />
    </div>
  );
}

export const HeroOverlay: StoryObj<typeof Hero> = {
  name: "Hero: text on image",
  parameters: { layout: "fullscreen" },
  render: () => (
    <Hero
      tone="dark"
      media={<Scene />}
      title="Made for the long run"
      body="Lightweight layers that breathe on mile one and still feel good on mile twenty."
      actions={<><Button>Shop running</Button><Button variant="outline">Find your fit</Button></>}
    />
  ),
};

export const HeroStacked: StoryObj<typeof Hero> = {
  name: "Hero: stacked, centred",
  parameters: { layout: "fullscreen" },
  render: () => (
    <Hero
      layout="stacked"
      align="center"
      media={<Scene />}
      title="Soft enough to live in"
      body="The Daybreak collection, in three new colours."
      actions={<Button>Shop the collection</Button>}
    />
  ),
};

export const Categories: StoryObj<typeof CategoryTile> = {
  render: () => (
    <div className="sb-categories">
      <CategoryTile href="#leggings" label="Leggings" media={art(product("stride"), "Deep sage")} />
      <CategoryTile href="#hoodies" label="Hoodies" media={art(hoodie, "Bone")} />
      <CategoryTile href="#shoes" label="Shoes" media={art(product("pace"))} />
      <CategoryTile href="#bags" label="Bags" media={art(product("studio"), "Black")} />
    </div>
  ),
};
