import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Price, StarRating, ColorPicker, SizePicker, QuantityStepper, ShippingMeter, VariantPicker, useVariantSelection, Button } from "@kalidask/ark-ui";
import { COLORS, product, optionsFor, variantsFor, art } from "../fixtures";

const meta: Meta = { title: "Components/Commerce" };
export default meta;

export const Prices: StoryObj<typeof Price> = {
  render: () => (
    <div className="sb-stack">
      <Price amount={9800} />
      <Price amount={4800} compareAt={6400} showDiscount />
      <Price amount={3800} from />
      <Price amount={19800} compareAt={24800} size="lg" showDiscount />
      <Price amount={1500000} currency="JPY" locale="ja-JP" />
      <Price amount={8900} currency="EUR" locale="de-DE" compareAt={11900} />
    </div>
  ),
};

export const Ratings: StoryObj<typeof StarRating> = {
  render: () => (
    <div className="sb-stack">
      <StarRating value={4.7} count={2318} />
      <StarRating value={3.4} count={12} showValue />
      <StarRating value={5} size={20} href="#reviews" count={1} />
    </div>
  ),
};

const legging = product("stride");

export const ColourAndSize: StoryObj = {
  name: "Colour and size pickers",
  render: function Render() {
    const sel = useVariantSelection({ options: optionsFor(legging), variants: variantsFor(legging), defaultSelected: { Color: "Black" } });
    return (
      <div className="sb-stack sb-narrow" style={{ gap: 28 }}>
        <VariantPicker.Provider state={sel}>
          <ColorPicker colors={legging.colors.map((c) => ({ value: c, swatch: COLORS[c]! }))} />
          <SizePicker sizes={legging.sizes} action={<a href="#size-guide" className="ark-link-btn">Size guide</a>} note={sel.variant?.stock && sel.variant.stock < 5 ? `Only ${sel.variant.stock} left` : undefined} />
        </VariantPicker.Provider>
        <p className="sb-label">Selected variant: {sel.variant ? `${sel.variant.id} (${sel.variant.stock} in stock)` : `choose ${sel.missing.join(", ")}`}</p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // Black / S is sold out: it's named that way and struck through.
    await expect(c.getByRole("radio", { name: "S, sold out" })).toHaveAttribute("data-unavailable");
    await userEvent.click(c.getByRole("radio", { name: "M" }));
    await expect(c.getByText("Only 2 left")).toBeInTheDocument();
    await userEvent.keyboard("{ArrowRight}");
    await expect(c.getByRole("radio", { name: "L" })).toHaveAttribute("aria-checked", "true");
  },
};

export const ImageSwatches: StoryObj = {
  render: () => {
    const hoodie = product("daybreak");
    return (
      <div className="sb-narrow">
        <VariantPicker.Root options={optionsFor(hoodie)} variants={variantsFor(hoodie)} defaultSelected={{ Color: "Bone" }}>
          <ColorPicker appearance="tile" colors={hoodie.colors.map((c) => ({ value: c, swatch: COLORS[c]!, image: art(hoodie, c) }))} />
        </VariantPicker.Root>
      </div>
    );
  },
};

export const ShoeSizes: StoryObj = {
  render: () => {
    const shoe = product("pace");
    return (
      <div className="sb-narrow">
        <VariantPicker.Root options={optionsFor(shoe)} variants={variantsFor(shoe)} defaultSelected={{ Color: "Volcanic" }}>
          <SizePicker label="Select size (US)" sizes={shoe.sizes} columns={5} />
        </VariantPicker.Root>
      </div>
    );
  },
};

export const SizeRequired: StoryObj = {
  name: "Size required error",
  render: function Render() {
    const [error, setError] = React.useState<string>();
    const sel = useVariantSelection({ options: optionsFor(legging), variants: variantsFor(legging), defaultSelected: { Color: "Mocha" } });
    return (
      <div className="sb-stack sb-narrow">
        <VariantPicker.Provider state={sel}>
          <SizePicker sizes={legging.sizes} error={error && !sel.selected.Size ? error : undefined} />
        </VariantPicker.Provider>
        <Button fullWidth size="lg" onClick={() => setError(sel.selected.Size ? undefined : "Select a size.")}>Add to bag</Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Add to bag" }));
    await expect(c.getByRole("radiogroup", { name: "Select size" })).toHaveAccessibleDescription("Select a size.");
  },
};

export const Quantity: StoryObj<typeof QuantityStepper> = {
  render: () => (
    <div className="sb-row">
      <QuantityStepper defaultValue={1} max={5} />
      <QuantityStepper size="sm" defaultValue={2} max={2} />
      <QuantityStepper defaultValue={1} disabled />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const [input] = c.getAllByRole("spinbutton");
    await userEvent.click(c.getAllByRole("button", { name: "Increase quantity" })[0]!);
    await expect(input).toHaveValue("2");
  },
};

export const FreeShipping: StoryObj<typeof ShippingMeter> = {
  render: () => (
    <div className="sb-stack sb-narrow" style={{ gap: 32 }}>
      <ShippingMeter threshold={7500} subtotal={2400} />
      <ShippingMeter threshold={7500} subtotal={6800} />
      <ShippingMeter threshold={7500} subtotal={9800} />
    </div>
  ),
};
