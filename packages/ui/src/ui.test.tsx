import * as React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, within, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import {
  Button,
  IconButton,
  TextField,
  Checkbox,
  Chip,
  ProductTile,
  ColorPicker,
  SizePicker,
  VariantPicker,
  CartProvider,
  CartDrawer,
  useCart,
  FilterPanel,
  ActiveFilters,
  useProductFilters,
  StarRating,
  ShippingMeter,
} from "./index";

async function expectNoAxeViolations(container: HTMLElement) {
  const result = await axe.run(container, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(", ")}`)).toEqual([]);
}

describe("Button", () => {
  it("defaults to type=button and blocks clicks while loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Add to bag</Button>);
    const btn = screen.getByRole("button", { name: "Add to bag" });
    expect(btn).toHaveAttribute("type", "button");
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<Button onClick={onClick} loading>Add to bag</Button>);
    expect(btn).toHaveAttribute("aria-busy", "true");
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
  it("renders a link with asChild", () => {
    render(<Button asChild variant="outline"><a href="/shop">Shop</a></Button>);
    expect(screen.getByRole("link", { name: "Shop" })).toHaveClass("ark-btn", "ark-btn--outline");
  });
  it("IconButton includes the count in its name", () => {
    render(<IconButton label="Bag" count={3}>x</IconButton>);
    expect(screen.getByRole("button", { name: "Bag, 3 items" })).toBeInTheDocument();
  });
});

describe("fields", () => {
  it("TextField links label, hint and error", async () => {
    render(<TextField label="Email" hint="We'll send the receipt here" error="Enter an email address" />);
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("We'll send the receipt here Enter an email address");
  });
  it("Checkbox shows its count and Chip toggles", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Checkbox label="Black" count={12} />
        <Chip selected={false}>Running</Chip>
      </>,
    );
    await user.click(screen.getByRole("checkbox", { name: "Black (12)" }));
    expect(screen.getByRole("checkbox", { name: "Black (12)" })).toBeChecked();
    expect(screen.getByRole("button", { name: "Running" })).toHaveAttribute("aria-pressed", "false");
  });
});

describe("ProductTile", () => {
  it("is one link plus independent actions, and previews colours", async () => {
    const user = userEvent.setup();
    const onFav = vi.fn();
    const onQuick = vi.fn();
    const { container } = render(
      <ProductTile
        href="/p/align"
        title="Align high-rise legging"
        subtitle="Women's 25 in"
        image={<div>default image</div>}
        price={9800}
        compareAt={12800}
        highlight={{ label: "Bestseller" }}
        colors={[
          { name: "Black", swatch: "#000", image: <div>black image</div> },
          { name: "Sage", swatch: "#9caf88", image: <div>sage image</div> },
        ]}
        onFavouriteChange={onFav}
        onQuickAdd={onQuick}
      />,
    );
    const article = screen.getByRole("article", { name: "Align high-rise legging" });
    expect(within(article).getAllByRole("link")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Favourite Align high-rise legging" }));
    expect(onFav).toHaveBeenCalledWith(true);
    await user.click(screen.getByRole("button", { name: "Quick add Align high-rise legging" }));
    expect(onQuick).toHaveBeenCalled();
    await user.hover(screen.getByRole("button", { name: "Preview Sage" }));
    expect(screen.getByText("sage image")).toBeInTheDocument();
    expect(screen.queryByText("default image")).not.toBeInTheDocument();
    expect(article).toHaveTextContent("Sale price $98.00");
    await expectNoAxeViolations(container);
  });
});

describe("Colour and size pickers", () => {
  const options = [
    { name: "Color", values: ["Black", "Sage"] },
    { name: "Size", values: ["XS", "S", "M"] },
  ];
  const variants = [
    { id: "b-xs", options: { Color: "Black", Size: "XS" }, stock: 3 },
    { id: "b-s", options: { Color: "Black", Size: "S" }, stock: 0 },
    { id: "b-m", options: { Color: "Black", Size: "M" }, stock: 2 },
    { id: "s-xs", options: { Color: "Sage", Size: "XS" }, stock: 0 },
    { id: "s-s", options: { Color: "Sage", Size: "S" }, stock: 0 },
    { id: "s-m", options: { Color: "Sage", Size: "M" }, stock: 0 },
  ];
  it("names sold-out sizes and shows the selected colour", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <VariantPicker.Root options={options} variants={variants} defaultSelected={{ Color: "Black" }}>
        <ColorPicker colors={[{ value: "Black", swatch: "#000" }, { value: "Sage", swatch: "#9caf88" }]} />
        <SizePicker sizes={["XS", "S", "M"]} columns={3} error="Select a size" />
      </VariantPicker.Root>,
    );
    expect(screen.getByRole("radio", { name: "S, sold out" })).toBeInTheDocument();
    expect(screen.getByRole("radiogroup", { name: "Select size" })).toHaveAccessibleDescription("Select a size");
    await user.click(screen.getByRole("radio", { name: "Sage" }));
    expect(screen.getByRole("radio", { name: "XS, sold out" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Sage" })).toHaveAttribute("data-unavailable");
    await expectNoAxeViolations(container);
  });
});

describe("CartDrawer", () => {
  function AddButton() {
    const cart = useCart();
    return <button onClick={() => cart.add({ id: "x", title: "Pace tank", variantTitle: "White / M", price: 4800, maxQuantity: 3 }, 2)}>Add</button>;
  }
  it("shows lines, totals, the meter and updates quantity", async () => {
    const user = userEvent.setup();
    render(
      <CartProvider>
        <AddButton />
        <CartDrawer freeShippingThreshold={15000} />
      </CartProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Add" }));
    await user.click(screen.getByRole("button", { name: "Bag, 2 items" }));
    const dialog = screen.getByRole("dialog", { name: "Bag (2)" });
    expect(within(dialog).getByText("Pace tank")).toBeInTheDocument();
    // The drawer's head and foot must not become extra page banner/contentinfo landmarks.
    expect(within(dialog).queryByRole("banner")).toBeNull();
    expect(within(dialog).queryByRole("contentinfo")).toBeNull();
    expect(within(dialog).getByRole("progressbar", { name: "Progress to free shipping" })).toHaveAttribute("aria-valuenow", "64");
    expect(dialog).toHaveTextContent("Add $54.00 more for free shipping.");
    await user.click(within(dialog).getByRole("button", { name: "Increase quantity" }));
    expect(dialog).toHaveTextContent("Subtotal$144.00");
    expect(within(dialog).getByRole("button", { name: "Increase quantity" })).toBeDisabled();
    await user.click(within(dialog).getByRole("button", { name: "Remove Pace tank" }));
    expect(dialog).toHaveTextContent("Your bag is empty");
  });
});

describe("FilterPanel", () => {
  type P = { name: string; color: string; activity: string; price: number };
  const items: P[] = [
    { name: "A", color: "Black", activity: "Yoga", price: 9800 },
    { name: "B", color: "Navy", activity: "Run", price: 6800 },
    { name: "C", color: "Black", activity: "Run", price: 12800 },
  ];
  function Listing() {
    const filters = useProductFilters({
      items,
      facets: { activity: { label: "Activity", getValue: (p: P) => p.activity }, color: { label: "Colour", getValue: (p: P) => p.color } },
      getPrice: (p) => p.price,
    });
    return (
      <>
        <FilterPanel filters={filters} swatches={{ color: { Black: "#000", Navy: "#1f2a44" } }} defaultOpen={["activity", "color"]} />
        <ActiveFilters filters={filters} />
        <p>{filters.results.length} results</p>
      </>
    );
  }
  it("filters with checkboxes and swatches, shows removable chips", async () => {
    const user = userEvent.setup();
    render(<Listing />);
    await user.click(screen.getByRole("checkbox", { name: "Run (2)" }));
    expect(screen.getByText("2 results")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Black" }));
    expect(screen.getByText("1 results")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Yoga (1)" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Remove filter Activity: Run" }));
    expect(screen.getByText("2 results")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(screen.getByText("3 results")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Active filters" })).not.toBeInTheDocument();
  });
});

describe("StarRating and ShippingMeter", () => {
  it("read cleanly", () => {
    render(
      <>
        <StarRating value={4.4} count={2310} showValue />
        <ShippingMeter threshold={7500} subtotal={8000} />
      </>,
    );
    expect(screen.getByRole("img", { name: "4.4 out of 5 stars, 2310 reviews" })).toBeInTheDocument();
    expect(screen.getByText("Your order ships free.")).toBeInTheDocument();
  });
});
