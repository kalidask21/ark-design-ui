import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { FilterBar, IconButton, RetailerSwitch, SearchBox, Wordmark, noFilters, type Retailer, type SearchFilters } from "@kalidask/ark-retaillens";
import { withRetailLens } from "./decorator";

const meta = {
  title: "RetailLens/Controls",
  decorators: [withRetailLens],
} satisfies Meta;
export default meta;

export const RetailerSwitchKeyboard: StoryObj = {
  name: "Retailer switch",
  render: function Interactive() {
    const [value, setValue] = useState<Retailer>("walmart");
    return <RetailerSwitch value={value} onChange={setValue} />;
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("radio", { name: "Walmart" }));
    await userEvent.keyboard("{ArrowRight}");
    await expect(c.getByRole("radio", { name: "Amazon" })).toBeChecked();
  },
};

export const Search: StoryObj = {
  name: "Search box",
  decorators: [(Story) => <div style={{ maxWidth: 560, minHeight: 220 }}><Story /></div>],
  render: function Interactive() {
    const [value, setValue] = useState("shoe");
    const all = ["shoes", "running shoes", "dress shoes", "shoe rack"];
    return <SearchBox value={value} onChange={setValue} onFocusChange={fn()} suggestions={all.filter((s) => s.includes(value.trim().toLowerCase()))} />;
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = c.getByRole("combobox", { name: "SEARCH THE CATALOG" });
    await userEvent.click(input);
    await expect(c.getByRole("listbox", { name: "Search suggestions" })).toBeVisible();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await expect(input).toHaveValue("running shoes");
  },
};

export const Filters: StoryObj = {
  name: "Filter bar",
  render: function Interactive() {
    const [filters, setFilters] = useState<SearchFilters>(noFilters);
    const [on, setOn] = useState(true);
    return (
      <FilterBar total={501} tookMs={4} query="cilantro" filters={filters} onFiltersChange={setFilters} personalization={{ on, onToggle: () => setOn(!on) }} />
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "In stock" }));
    await expect(c.getByRole("button", { name: "In stock" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(c.getByRole("button", { name: "Clear filters" }));
    await expect(c.getByRole("button", { name: "In stock" })).toHaveAttribute("aria-pressed", "false");
  },
};

export const Header: StoryObj = {
  render: function Interactive() {
    const [retailer, setRetailer] = useState<Retailer>("walmart");
    const [q, setQ] = useState("");
    return (
      <div className="app" data-theme={retailer} style={{ minHeight: 0 }}>
        <header className="topbar" style={{ position: "relative" }}>
          <Wordmark href="#" />
          <SearchBox value={q} onChange={setQ} onFocusChange={fn()} suggestions={[]} />
          <div className="header-actions">
            <RetailerSwitch value={retailer} onChange={setRetailer} />
            <IconButton icon="settings" label="Preferences" />
          </div>
        </header>
      </div>
    );
  },
  parameters: { layout: "fullscreen" },
};

export const IconButtons: StoryObj = {
  render: () => (
    <div style={{ display: "flex", gap: 8 }}>
      <IconButton icon="settings" label="Preferences" />
      <IconButton icon="close" label="Close" />
      <IconButton icon="mic" label="Start voice input" />
    </div>
  ),
};
