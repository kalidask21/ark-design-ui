import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import { ProductCard, ProductSkeleton, PriceComparison, RelatedProductsView, type Comparison } from "@kalidask/ark-retaillens";
import { product, withRetailLens } from "./decorator";

const comparison: Comparison = {
  referencePriceCents: 4999,
  offers: [
    { id: "w", retailer: "walmart", priceCents: 4999, currency: "USD" },
    { id: "a", retailer: "amazon", priceCents: 4699, currency: "USD" },
    { id: "t", retailer: "target", priceCents: 5199, currency: "USD" },
  ],
};
const pairing = (term: string, image: string) => ({
  term,
  status: "ready" as const,
  product: { ...product, id: term, name: `Simulated ${term}`, imageUrl: `/retaillens/${image}.svg`, priceCents: 199 },
});

const meta = {
  title: "RetailLens/Catalog/ProductCard",
  component: ProductCard,
  args: { product },
  decorators: [(Story, ctx) => <div style={{ maxWidth: ctx.parameters.cardWidth ?? 300 }}><Story /></div>, withRetailLens],
  parameters: {
    docs: {
      description: {
        component:
          "Catalog result card. One simulated label, stock state, demo price note, optional cross-retailer comparison and a details disclosure that expands the card to the full grid row. Pass `renderRelated` to add pairings while details are open.",
      },
    },
  },
} satisfies Meta<typeof ProductCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Synthetic: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { name: "Everyday running shoes" })).toBeVisible();
    await expect(c.getByRole("img", { name: "Everyday running shoes" })).toBeVisible();
    await expect(c.queryByRole("link")).not.toBeInTheDocument();
  },
};
export const OutOfStock: Story = { args: { product: { ...product, inStock: false } } };
export const WithComparison: Story = { args: { comparison } };
export const LowestPriceHere: Story = {
  args: { product: { ...product, retailer: "amazon", priceCents: 4699 }, comparison: { ...comparison, referencePriceCents: 4699 } },
};
export const LongName: Story = {
  args: { product: { ...product, name: "Lightweight everyday running shoes with breathable mesh and extra cushioning for long-distance training" } },
};
export const ImageUnavailable: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    fireEvent.error(c.getByRole("img", { name: product.name }));
    await expect(c.getByRole("img", { name: "Image unavailable" })).toBeVisible();
  },
};
export const Amazon: Story = { args: { product: { ...product, retailer: "amazon", sourceAdapter: "mock-amazon-creators" } } };
export const Target: Story = { args: { product: { ...product, retailer: "target", sourceAdapter: "mock-target-proposed" } } };
export const LegacyRecord: Story = {
  args: { product: { ...product, schemaVersion: undefined, sourceAdapter: undefined, sourceContractVersion: undefined } },
};
export const ExpiredAuthorized: Story = {
  args: {
    product: { ...product, sourceType: "authorized", sourceExpiresAt: "2020-01-01T00:00:00Z", productUrl: "https://products.example.invalid/mock" },
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Availability needs refresh")).toBeVisible();
    await expect(c.queryByRole("link", { name: /source/i })).not.toBeInTheDocument();
  },
};
export const ExpandedWithPairings: Story = {
  parameters: { cardWidth: 960 },
  decorators: [(Story) => <div className="grid"><Story /></div>],
  args: {
    renderRelated: () => <RelatedProductsView pairings={[pairing("tomato", "grocery"), pairing("water", "household")]} onSearch={fn()} />,
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText("Product details"));
    await expect(c.getByText("Walmart demo catalog")).toBeVisible();
    await expect(c.getByRole("region", { name: "Recommended companion products" })).toBeVisible();
    await expect(c.getByRole("button", { name: "Search tomato" })).toBeVisible();
  },
};

export const Loading: StoryObj = {
  render: () => (
    <div className="grid" style={{ gridTemplateColumns: "repeat(2, 1fr)", maxWidth: 600 }}>
      <ProductSkeleton />
      <ProductSkeleton />
    </div>
  ),
};

export const ComparisonOnly: StoryObj<typeof PriceComparison> = {
  render: () => <PriceComparison comparison={comparison} priceCents={4999} retailer="walmart" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Lowest in-stock demo price")).toBeVisible();
    await userEvent.click(c.getByText("Lowest in-stock demo price"));
    await expect(c.getByRole("group", { name: "Demo price comparison" })).toBeVisible();
  },
};

export const PairingsEmpty: StoryObj<typeof RelatedProductsView> = {
  decorators: [(Story) => <div style={{ maxWidth: 640 }}><Story /></div>],
  render: () => (
    <RelatedProductsView
      pairings={[
        { term: "tomato", status: "empty" },
        { term: "water", status: "empty" },
      ]}
      onSearch={fn()}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText("No matching catalog product")).toHaveLength(2);
  },
};
