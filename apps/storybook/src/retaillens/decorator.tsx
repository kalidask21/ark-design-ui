import type { Decorator } from "@storybook/react-vite";
import "../../../../packages/retaillens/src/styles.css";

/** Wraps RetailLens stories in the themed app root; pick the retailer in the toolbar. */
export const withRetailLens: Decorator = (Story, ctx) => (
  <div className="app" data-theme={ctx.globals.retailer ?? "walmart"} style={{ minHeight: 0, padding: 24 }}>
    <Story />
  </div>
);

export const product = {
  id: "storybook-shoes",
  name: "Everyday running shoes",
  retailer: "walmart",
  brand: "Demo Athletics",
  category: "shoes",
  department: "sports",
  priceCents: 4999,
  currency: "USD",
  imageUrl: "/retaillens/shoes.svg",
  productUrl: null,
  sourceType: "synthetic",
  inStock: true,
  description: "Simulated lightweight running shoe. Educational catalog; not a real offer.",
  color: "blue",
  updatedAt: "2026-01-01T00:00:00Z",
  schemaVersion: 2,
  sourceAdapter: "mock-walmart-opd",
  sourceContractVersion: "0.1.0",
} as const satisfies import("@kalidask/ark-retaillens").Product;
