import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { TextField, Select, Checkbox, Chip, Accordion, AccordionItem, Button } from "@kalidask/ark-ui";

const meta: Meta = { title: "Components/Forms", decorators: [(S) => <div className="sb-narrow"><S /></div>] };
export default meta;

export const TextFields: StoryObj<typeof TextField> = {
  render: () => (
    <div className="sb-stack">
      <TextField label="Email address" type="email" autoComplete="email" />
      <TextField label="Postcode" defaultValue="SW1A 1AA" hint="We use this to show delivery dates." />
      <TextField label="Promo code" error="This code has expired." defaultValue="SUMMER10" end={<Button size="sm" variant="ghost">Apply</Button>} />
      <TextField label="Phone" disabled />
    </div>
  ),
};

export const FloatingLabel: StoryObj<typeof TextField> = {
  render: () => <TextField label="First name" />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText("First name");
    await userEvent.type(input, "Sam");
    await expect(input).toHaveValue("Sam");
  },
};

export const Selects: StoryObj<typeof Select> = {
  render: () => (
    <div className="sb-stack">
      <Select label="Sort by" defaultValue="featured">
        <option value="featured">Featured</option>
        <option value="new">Newest</option>
        <option value="low">Price: low to high</option>
        <option value="high">Price: high to low</option>
      </Select>
      <Select label="Country" error="Choose where we should ship to." defaultValue="">
        <option value="" disabled>Select</option>
        <option>United States</option>
        <option>United Kingdom</option>
      </Select>
    </div>
  ),
};

export const Checkboxes: StoryObj<typeof Checkbox> = {
  render: () => (
    <div className="sb-stack" style={{ gap: 4 }}>
      <Checkbox label="Yoga" count={42} defaultChecked />
      <Checkbox label="Running" count={31} />
      <Checkbox label="Hiking" count={0} disabled />
      <Checkbox label="Keep me signed in" />
    </div>
  ),
};

export const Chips: StoryObj<typeof Chip> = {
  render: function Render() {
    const [on, setOn] = React.useState<string[]>(["Run"]);
    const all = ["Run", "Yoga", "Train", "Hike", "Lounge"];
    return (
      <div className="sb-stack">
        <div className="sb-row" role="group" aria-label="Activity">
          {all.map((a) => (
            <Chip key={a} selected={on.includes(a)} onClick={() => setOn((s) => (s.includes(a) ? s.filter((x) => x !== a) : [...s, a]))}>
              {a}
            </Chip>
          ))}
        </div>
        <div className="sb-row">
          <Chip onRemove={() => {}} aria-label="Remove filter Black">Black</Chip>
          <Chip onRemove={() => {}} aria-label="Remove filter Size M">M</Chip>
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const yoga = within(canvasElement).getByRole("button", { name: "Yoga" });
    await userEvent.click(yoga);
    await expect(yoga).toHaveAttribute("aria-pressed", "true");
  },
};

export const ProductDetails: StoryObj<typeof AccordionItem> = {
  name: "Accordion",
  render: () => (
    <Accordion>
      <AccordionItem title="Details" open>
        <p>Buttery soft, four-way stretch fabric. High rise with a hidden waistband pocket. 25 in inseam.</p>
      </AccordionItem>
      <AccordionItem title="Fit">
        <p>Snug fit. If you're between sizes, size up.</p>
      </AccordionItem>
      <AccordionItem title="Shipping and returns">
        <p>Free standard shipping on orders over $75. Free returns within 30 days.</p>
      </AccordionItem>
      <AccordionItem title="Reviews" meta="4.7 (2,318)">
        <p>Reviews go here.</p>
      </AccordionItem>
    </Accordion>
  ),
};
