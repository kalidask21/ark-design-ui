import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, screen, waitFor } from "storybook/test";
import { CartDrawer, CartProvider, useCart, Button, FilterPanel, ActiveFilters, useProductFilters } from "@kalidask/ark-ui";
import { PRODUCTS, COLORS, type Product } from "../fixtures";
import { lineImage, SAMPLE_LINES } from "../site";

const meta: Meta = { title: "Components/Overlays" };
export default meta;

function AddDemo() {
  const cart = useCart();
  return (
    <Button variant="outline" onClick={() => cart.add({ id: "lift-rose-s", title: "Lift support bra", variantTitle: "Rose clay / S", price: 6800, maxQuantity: 3, meta: { kind: "bra", color: "Rose clay" } })}>
      Add a bra
    </Button>
  );
}

export const Bag: StoryObj<typeof CartDrawer> = {
  name: "Cart drawer",
  render: () => (
    <CartProvider defaultLines={SAMPLE_LINES}>
      <div className="sb-row">
        <CartDrawer freeShippingThreshold={25000} renderImage={lineImage} />
        <AddDemo />
      </div>
    </CartProvider>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Bag, 3 items" }));
    const dialog = await screen.findByRole("dialog", { name: "Bag (3)" });
    await expect(within(dialog).getByText("You save")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Remove Tempo running tank" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Bag (1)" })).toBeInTheDocument());
  },
};

export const EmptyBag: StoryObj<typeof CartDrawer> = {
  name: "Cart drawer: empty",
  render: () => (
    <CartProvider>
      <CartDrawer defaultOpen trigger={null} />
    </CartProvider>
  ),
};

type F = "category" | "activity" | "color" | "size";
function Listing({ withPanel = true }: { withPanel?: boolean }) {
  const filters = useProductFilters<Product, F>({
    items: PRODUCTS,
    facets: {
      category: { label: "Category", getValue: (p) => p.category },
      activity: { label: "Activity", getValue: (p) => p.activity },
      color: { label: "Colour", getValue: (p) => p.colors },
      size: { label: "Size", getValue: (p) => p.sizes, order: ["XS", "S", "M", "L", "XL"] },
    },
    getPrice: (p) => p.price,
  });
  return (
    <div style={{ display: "grid", gridTemplateColumns: withPanel ? "280px 1fr" : "1fr", gap: 32 }}>
      {withPanel ? <FilterPanel filters={filters} swatches={{ color: COLORS }} defaultOpen={["category", "color", "price"]} hideEmpty /> : null}
      <div className="sb-stack" style={{ alignContent: "start" }}>
        <ActiveFilters filters={filters} />
        <p className="sb-label" aria-live="polite">{filters.results.length} of {filters.total} products</p>
        <ul className="sb-stack" style={{ margin: 0, paddingLeft: 18 }}>
          {filters.results.map((p) => <li key={p.id}>{p.title}</li>)}
        </ul>
      </div>
    </div>
  );
}

export const Filters: StoryObj<typeof FilterPanel> = {
  name: "Filter panel",
  render: () => <Listing />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("checkbox", { name: /^Leggings/ }));
    await expect(c.getByText("1 of 10 products")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Remove filter Category: Leggings" }));
    await userEvent.click(c.getByRole("button", { name: "Volcanic" }));
    await expect(c.getByText("2 of 10 products")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Clear all" }));
  },
};
