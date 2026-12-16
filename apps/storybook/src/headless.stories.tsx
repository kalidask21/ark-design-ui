import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, screen } from "storybook/test";
import { Sheet, RovingFocusGroup, RovingFocusItem } from "@kalidask/ark-headless";
import { VariantPicker, ProductGallery, Carousel, QuantityStepper, Price, CartProvider, useCart, useProductFilters } from "@kalidask/ark-commerce";
import { product, optionsFor, variantsFor, PRODUCTS } from "./fixtures";

/** The behaviour layers with no skin at all, to show exactly what they do. */
const meta: Meta = { title: "Headless", decorators: [(S) => <div className="sb-plain"><S /></div>] };
export default meta;

export const VariantPickerRaw: StoryObj = {
  name: "VariantPicker",
  render: () => {
    const p = product("stride");
    return (
      <VariantPicker.Root options={optionsFor(p)} variants={variantsFor(p)} defaultSelected={{ Color: "Black" }}>
        <div className="sb-stack">
          {optionsFor(p).map((o) => (
            <VariantPicker.Option key={o.name} name={o.name}>
              <p><VariantPicker.Label>{o.name}</VariantPicker.Label>: <VariantPicker.SelectedValue placeholder="choose one" /></p>
              <VariantPicker.Values className="sb-row">
                {o.values.map((v) => <VariantPicker.Value key={v} value={v}>{v}</VariantPicker.Value>)}
              </VariantPicker.Values>
            </VariantPicker.Option>
          ))}
        </div>
      </VariantPicker.Root>
    );
  },
};

export const GalleryRaw: StoryObj = {
  name: "ProductGallery",
  render: () => (
    <ProductGallery.Root count={3}>
      <ProductGallery.Viewport style={{ width: 300, height: 120, display: "grid", placeItems: "center", background: "#eee" }}>
        {[0, 1, 2].map((i) => <ProductGallery.Slide key={i} index={i}>Image {i + 1}</ProductGallery.Slide>)}
      </ProductGallery.Viewport>
      <div className="sb-row" style={{ marginTop: 8 }}>
        <ProductGallery.Prev>Prev</ProductGallery.Prev>
        <ProductGallery.Thumbnails className="sb-row">
          {[0, 1, 2].map((i) => <ProductGallery.Thumbnail key={i} index={i}>{i + 1}</ProductGallery.Thumbnail>)}
        </ProductGallery.Thumbnails>
        <ProductGallery.Next>Next</ProductGallery.Next>
      </div>
    </ProductGallery.Root>
  ),
};

export const CarouselRaw: StoryObj = {
  name: "Carousel",
  render: () => (
    <Carousel.Root aria-label="Demo">
      <div className="sb-row" style={{ marginBottom: 8 }}>
        <Carousel.Prev>Prev</Carousel.Prev>
        <Carousel.Next>Next</Carousel.Next>
      </div>
      <Carousel.Viewport className="sb-plain-viewport">
        {Array.from({ length: 8 }, (_, i) => <Carousel.Slide key={i} index={i}>Slide {i + 1}</Carousel.Slide>)}
      </Carousel.Viewport>
    </Carousel.Root>
  ),
};

export const QuantityRaw: StoryObj = {
  name: "QuantityStepper",
  render: () => (
    <QuantityStepper.Root defaultValue={1} max={5} aria-label="Quantity" className="sb-row">
      <QuantityStepper.Decrement>−</QuantityStepper.Decrement>
      <QuantityStepper.Input style={{ width: 40, textAlign: "center" }} />
      <QuantityStepper.Increment>+</QuantityStepper.Increment>
    </QuantityStepper.Root>
  ),
};

export const PriceRaw: StoryObj = { name: "Price", render: () => <Price amount={4800} compareAt={6400} showDiscount /> };

function CartDemo() {
  const cart = useCart();
  return (
    <div className="sb-stack">
      <div className="sb-row">
        <button onClick={() => cart.add({ id: "a", title: "Tank", price: 4800, maxQuantity: 3 })}>Add tank (max 3)</button>
        <button onClick={() => cart.add({ id: "b", title: "Cap", price: 3800 })}>Add cap</button>
        <button onClick={() => cart.clear()}>Clear</button>
      </div>
      <pre style={{ margin: 0 }}>{JSON.stringify({ count: cart.count, subtotal: cart.subtotal, lines: cart.lines.map((l) => `${l.title} × ${l.quantity}`) }, null, 2)}</pre>
    </div>
  );
}
export const CartState: StoryObj = { name: "CartProvider + useCart", render: () => <CartProvider><CartDemo /></CartProvider> };

function FiltersDemo() {
  const f = useProductFilters({ items: PRODUCTS, facets: { activity: { label: "Activity", getValue: (p) => p.activity } } });
  return (
    <div className="sb-stack">
      <div className="sb-row">
        {f.values("activity").map((v) => (
          <button key={v.value} aria-pressed={v.selected} onClick={() => f.toggle("activity", v.value)} style={v.selected ? { background: "#000", color: "#fff" } : undefined}>
            {v.value} ({v.count})
          </button>
        ))}
      </div>
      <p style={{ margin: 0 }}>{f.results.map((p) => p.title).join(", ")}</p>
    </div>
  );
}
export const Filters: StoryObj = { name: "useProductFilters", render: () => <FiltersDemo /> };

export const SheetRaw: StoryObj = {
  name: "Sheet",
  render: () => (
    <Sheet.Root>
      <Sheet.Trigger>Open sheet</Sheet.Trigger>
      <Sheet.Portal>
        <Sheet.Overlay className="sb-plain-overlay" />
        <Sheet.Content className="sb-plain-sheet">
          <Sheet.Title>Sheet</Sheet.Title>
          <Sheet.Description>Focus is trapped, the page doesn't scroll, and Escape closes it.</Sheet.Description>
          <Sheet.Close>Close</Sheet.Close>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Open sheet" }));
    await expect(await screen.findByRole("dialog", { name: "Sheet" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
  },
};

export const RovingFocus: StoryObj = {
  name: "RovingFocusGroup",
  render: () => (
    <RovingFocusGroup role="toolbar" aria-label="Formatting" orientation="horizontal" className="sb-row">
      {["Bold", "Italic", "Underline"].map((t, i) => (
        <RovingFocusItem key={t} asChild active={i === 0}>
          <button>{t}</button>
        </RovingFocusItem>
      ))}
    </RovingFocusGroup>
  ),
};
