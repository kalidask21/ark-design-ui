import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta = { title: "Foundations", tags: ["!autodocs"] };
export default meta;

const COLORS = [
  ["--ark-ink", "Text, primary buttons, focus ring"],
  ["--ark-paper", "Page background"],
  ["--ark-surface", "Image plates, chips, filled fields"],
  ["--ark-surface-2", "Dividers, hovers, tracks"],
  ["--ark-line", "Borders on inputs and size buttons"],
  ["--ark-muted", "Secondary text, struck prices"],
  ["--ark-sale", "Sale, errors, low stock"],
  ["--ark-new", "Just in, bestseller"],
  ["--ark-member", "Member prices"],
  ["--ark-success", "Discounts, free shipping, confirmations"],
];

export const Colors: StoryObj = {
  render: () => (
    <div className="sb-swatches">
      {COLORS.map(([v, use]) => (
        <div key={v} className="sb-swatch">
          <span style={{ background: `var(${v})` }} />
          <strong>{use}</strong>
          <code>{v}</code>
        </div>
      ))}
    </div>
  ),
};

const TYPE = [
  ["Display", { font: "700 var(--ark-display)/0.9 var(--ark-font)", fontStretch: "75%", letterSpacing: "-0.02em" }, "Move your way"],
  ["3xl · 48", { font: "700 48px/0.95 var(--ark-font)", fontStretch: "75%" }, "Get first access"],
  ["2xl · 32", { font: "500 32px/1.15 var(--ark-font)" }, "Stride 7/8 legging"],
  ["xl · 24", { font: "500 24px/1.2 var(--ark-font)" }, "Wear it with"],
  ["lg · 20", { font: "500 20px/1.3 var(--ark-font)" }, "Details and care"],
  ["md · 16", { font: "400 16px/1.5 var(--ark-font)" }, "Buttery soft, four-way stretch fabric that holds its shape through every rep."],
  ["sm · 14", { font: "400 14px/1.4 var(--ark-font)" }, "Free returns within 30 days."],
  ["xs · 12", { font: "400 12px/1.4 var(--ark-font)" }, "We'll send the receipt here."],
] as const;

export const Typography: StoryObj = {
  render: () => (
    <div className="sb-type">
      {TYPE.map(([name, style, sample]) => (
        <div key={name} className="sb-type__row">
          <span>{name}</span>
          <span style={style}>{sample}</span>
        </div>
      ))}
    </div>
  ),
};
