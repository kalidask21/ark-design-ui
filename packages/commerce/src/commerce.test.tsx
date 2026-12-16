import * as React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, act, renderHook } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  formatMoney,
  discountPercent,
  Price,
  Rating,
  getStarFills,
  VariantPicker,
  useVariantSelection,
  QuantityStepper,
  ProductGallery,
  Carousel,
  CartProvider,
  useCart,
  useFreeShipping,
  useProductFilters,
  ProductCard,
  type ProductOption,
  type ProductVariant,
} from "./index";

describe("money", () => {
  it("formats minor units per currency", () => {
    expect(formatMoney(129900, "USD")).toBe("$1,299.00");
    expect(formatMoney(1500, { currency: "JPY", locale: "en-US" })).toBe("¥1,500");
    expect(formatMoney(4000, { currency: "USD", trimWholeAmounts: true })).toBe("$40");
    expect(discountPercent(9000, 12000)).toBe(25);
    expect(discountPercent(9000, 8000)).toBe(0);
  });
});

describe("Price", () => {
  it("labels sale and regular prices for screen readers", () => {
    render(<Price data-testid="p" amount={9000} compareAt={12000} showDiscount />);
    const p = screen.getByTestId("p");
    expect(p).toHaveAttribute("data-on-sale");
    expect(p).toHaveTextContent("Sale price $90.00 Regular price $120.00 -25%");
  });
  it("shows one price when not discounted", () => {
    render(<Price data-testid="p" amount={9000} compareAt={9000} from />);
    expect(screen.getByTestId("p")).toHaveTextContent(/^From \$90\.00$/);
  });
});

describe("Rating", () => {
  it("is one labelled image", () => {
    expect(getStarFills(3.6)).toEqual([1, 1, 1, expect.closeTo(0.6), 0]);
    render(<Rating value={4.62} count={128} />);
    expect(screen.getByRole("img", { name: "4.6 out of 5 stars, 128 reviews" })).toBeInTheDocument();
  });
});

const options: ProductOption[] = [
  { name: "Color", values: ["Yellow", "Navy"] },
  { name: "Size", values: ["S", "M", "L"] },
];
const variants: ProductVariant[] = [
  { id: "y-s", options: { Color: "Yellow", Size: "S" }, stock: 2 },
  { id: "y-m", options: { Color: "Yellow", Size: "M" }, stock: 0 },
  { id: "y-l", options: { Color: "Yellow", Size: "L" }, stock: 5 },
  { id: "n-s", options: { Color: "Navy", Size: "S" }, stock: 1 },
  { id: "n-m", options: { Color: "Navy", Size: "M" }, stock: 3 },
];

describe("useVariantSelection", () => {
  it("resolves the variant and availability per value", () => {
    const { result } = renderHook(() => useVariantSelection({ options, variants, defaultSelected: { Color: "Yellow" } }));
    expect(result.current.isComplete).toBe(false);
    expect(result.current.missing).toEqual(["Size"]);
    expect(result.current.isAvailable("Size", "M")).toBe(false);
    expect(result.current.isAvailable("Size", "L")).toBe(true);
    act(() => result.current.select("Color", "Navy"));
    expect(result.current.isAvailable("Size", "M")).toBe(true);
    expect(result.current.exists("Size", "L")).toBe(false);
    act(() => result.current.select("Size", "M"));
    expect(result.current.variant?.id).toBe("n-m");
    expect(result.current.available).toBe(true);
  });
});

describe("VariantPicker", () => {
  function Picker(props: { disableUnavailable?: boolean }) {
    return (
      <VariantPicker.Root options={options} variants={variants} defaultSelected={{ Color: "Yellow", Size: "S" }}>
        {options.map((o) => (
          <VariantPicker.Option key={o.name} name={o.name} disableUnavailable={props.disableUnavailable}>
            <VariantPicker.Label>{o.name}</VariantPicker.Label>
            <VariantPicker.Values>
              {o.values.map((v) => (
                <VariantPicker.Value key={v} value={v}>{v}</VariantPicker.Value>
              ))}
            </VariantPicker.Values>
          </VariantPicker.Option>
        ))}
      </VariantPicker.Root>
    );
  }
  it("is a labelled radio group; arrows move and select", async () => {
    const user = userEvent.setup();
    render(<Picker />);
    const size = screen.getByRole("radiogroup", { name: "Size" });
    expect(screen.getByRole("radio", { name: "S" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "M" })).toHaveAttribute("data-unavailable");
    await user.click(screen.getByRole("radio", { name: "S" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "M" })).toHaveFocus();
    expect(screen.getByRole("radio", { name: "M" })).toHaveAttribute("aria-checked", "true");
    expect(size).toBeInTheDocument();
  });
  it("skips sold-out values when disableUnavailable", async () => {
    const user = userEvent.setup();
    render(<Picker disableUnavailable />);
    await user.click(screen.getByRole("radio", { name: "S" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "L" })).toHaveFocus();
    await user.click(screen.getByRole("radio", { name: "M" }));
    expect(screen.getByRole("radio", { name: "M" })).toHaveAttribute("aria-checked", "false");
  });
});

describe("QuantityStepper", () => {
  function Q() {
    return (
      <QuantityStepper.Root defaultValue={2} min={1} max={5} aria-label="Quantity">
        <QuantityStepper.Decrement>−</QuantityStepper.Decrement>
        <QuantityStepper.Input />
        <QuantityStepper.Increment>+</QuantityStepper.Increment>
      </QuantityStepper.Root>
    );
  }
  it("steps, clamps typed values and disables at limits", async () => {
    const user = userEvent.setup();
    render(<Q />);
    const input = screen.getByRole("spinbutton", { name: "Quantity" });
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    expect(input).toHaveValue("3");
    await user.click(input);
    await user.keyboard("{End}");
    expect(input).toHaveAttribute("aria-valuenow", "5");
    expect(screen.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
    await user.clear(input);
    await user.type(input, "40");
    await user.tab();
    expect(input).toHaveValue("5");
    await user.click(input);
    await user.keyboard("{Home}{ArrowDown}");
    expect(input).toHaveValue("1");
    expect(screen.getByRole("button", { name: "Decrease quantity" })).toBeDisabled();
  });
});

describe("ProductGallery", () => {
  it("switches images from thumbnails, arrows and buttons", async () => {
    const user = userEvent.setup();
    render(
      <ProductGallery.Root count={3}>
        <ProductGallery.Viewport>
          {[0, 1, 2].map((i) => (
            <ProductGallery.Slide key={i} index={i}>Image {i + 1}</ProductGallery.Slide>
          ))}
        </ProductGallery.Viewport>
        <ProductGallery.Prev>Prev</ProductGallery.Prev>
        <ProductGallery.Next>Next</ProductGallery.Next>
        <ProductGallery.Thumbnails>
          {[0, 1, 2].map((i) => (
            <ProductGallery.Thumbnail key={i} index={i}>View {i + 1}</ProductGallery.Thumbnail>
          ))}
        </ProductGallery.Thumbnails>
      </ProductGallery.Root>,
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Image 1");
    await user.click(screen.getByRole("tab", { name: "View 1" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "View 2" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Image 2");
    await user.click(screen.getByRole("button", { name: "Previous image" }));
    await user.click(screen.getByRole("button", { name: "Previous image" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Image 3");
  });
});

describe("Carousel", () => {
  it("labels slides and enables Next only when there's more to scroll", () => {
    render(
      <Carousel.Root aria-label="Wear it with">
        <Carousel.Prev />
        <Carousel.Viewport data-testid="vp">
          {[0, 1, 2].map((i) => (
            <Carousel.Slide key={i} index={i}>Item {i}</Carousel.Slide>
          ))}
        </Carousel.Viewport>
        <Carousel.Next />
      </Carousel.Root>,
    );
    expect(screen.getByRole("region", { name: "Wear it with" })).toHaveAttribute("aria-roledescription", "carousel");
    expect(screen.getByRole("group", { name: "2 of 3" })).toBeInTheDocument();
    const vp = screen.getByTestId("vp");
    Object.defineProperties(vp, { clientWidth: { value: 300, configurable: true }, scrollWidth: { value: 900, configurable: true } });
    act(() => vp.dispatchEvent(new Event("scroll")));
    expect(screen.getByRole("button", { name: "Previous slides" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next slides" })).toBeEnabled();
    Object.defineProperty(vp, "scrollLeft", { value: 600, configurable: true });
    act(() => vp.dispatchEvent(new Event("scroll")));
    expect(screen.getByRole("button", { name: "Next slides" })).toBeDisabled();
  });
});

describe("cart", () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => <CartProvider>{children}</CartProvider>;
  it("merges lines by variant, respects stock, totals and announces", () => {
    const { result } = renderHook(() => ({ cart: useCart(), ship: useFreeShipping(20000) }), { wrapper });
    const smock = { id: "y-s", title: "Smock", variantTitle: "Yellow / S", price: 9000, compareAt: 12000, maxQuantity: 2 };
    act(() => result.current.cart.add(smock));
    act(() => result.current.cart.add(smock, 5));
    expect(result.current.cart.lines).toHaveLength(1);
    expect(result.current.cart.count).toBe(2);
    expect(result.current.cart.subtotal).toBe(18000);
    expect(result.current.cart.savings).toBe(6000);
    expect(result.current.ship.remaining).toBe(2000);
    expect(result.current.ship.remainingText).toBe("$20.00");
    expect(screen.getByRole("status")).toHaveTextContent("Added Smock, Yellow / S to your bag.");
    act(() => result.current.cart.add({ id: "hat", title: "Hat", price: 3000 }));
    expect(result.current.ship.qualified).toBe(true);
    act(() => result.current.cart.setQuantity("y-s", 0));
    expect(result.current.cart.lines.map((l) => l.id)).toEqual(["hat"]);
    expect(screen.getByRole("status")).toHaveTextContent("Removed Smock, Yellow / S from your bag.");
  });
  it("persists under a key", () => {
    localStorage.clear();
    const persisted = ({ children }: { children: React.ReactNode }) => <CartProvider persistKey="bag">{children}</CartProvider>;
    const first = renderHook(() => useCart(), { wrapper: persisted });
    act(() => first.result.current.add({ id: "a", title: "A", price: 100 }, 3));
    first.unmount();
    const second = renderHook(() => useCart(), { wrapper: persisted });
    expect(second.result.current.count).toBe(3);
  });
});

describe("useProductFilters", () => {
  type P = { name: string; cat: string; sizes: string[]; price: number };
  const items: P[] = [
    { name: "Smock", cat: "Jackets", sizes: ["S", "M"], price: 12000 },
    { name: "Parka", cat: "Jackets", sizes: ["L"], price: 18000 },
    { name: "Bib", cat: "Trousers", sizes: ["M", "L"], price: 9000 },
    { name: "Hat", cat: "Hats", sizes: ["One size"], price: 3000 },
  ];
  const facets = { cat: { label: "Category", getValue: (p: P) => p.cat }, size: { label: "Size", getValue: (p: P) => p.sizes } };
  const sorts = { low: { label: "Price, low to high", compare: (a: P, b: P) => a.price - b.price } };

  it("ORs within a facet, ANDs across, with live counts", () => {
    const { result } = renderHook(() => useProductFilters({ items, facets, sorts, getPrice: (p) => p.price, getText: (p) => p.name }));
    act(() => result.current.toggle("cat", "Jackets"));
    expect(result.current.results.map((p) => p.name)).toEqual(["Smock", "Parka"]);
    // Size counts reflect the Jackets filter; category counts ignore their own facet.
    expect(result.current.values("size").find((v) => v.value === "M")?.count).toBe(1);
    expect(result.current.values("cat").find((v) => v.value === "Trousers")?.count).toBe(1);
    act(() => result.current.toggle("cat", "Trousers"));
    act(() => result.current.toggle("size", "L"));
    expect(result.current.results.map((p) => p.name)).toEqual(["Parka", "Bib"]);
    act(() => result.current.setSort("low"));
    expect(result.current.results.map((p) => p.name)).toEqual(["Bib", "Parka"]);
    expect(result.current.active.map((a) => a.key)).toEqual(["cat:Jackets", "cat:Trousers", "size:L"]);
    act(() => result.current.active[2]!.remove());
    act(() => result.current.setPriceRange([10000, 20000]));
    expect(result.current.results.map((p) => p.name)).toEqual(["Smock", "Parka"]);
    act(() => result.current.setQuery("par"));
    expect(result.current.results.map((p) => p.name)).toEqual(["Parka"]);
    act(() => result.current.clear());
    expect(result.current.results).toHaveLength(4);
    expect(result.current.priceBounds).toEqual([3000, 18000]);
  });
});

describe("ProductCard", () => {
  it("is an article named by its title link, with separate actions", () => {
    render(
      <ProductCard.Root>
        <ProductCard.Title>
          <ProductCard.Link href="/smock">Harbour smock</ProductCard.Link>
        </ProductCard.Title>
        <ProductCard.Actions>
          <button>Quick add</button>
        </ProductCard.Actions>
      </ProductCard.Root>,
    );
    expect(screen.getByRole("article", { name: "Harbour smock" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Harbour smock" })).toHaveAttribute("href", "/smock");
    expect(screen.getByRole("button", { name: "Quick add" })).toBeInTheDocument();
  });
});
