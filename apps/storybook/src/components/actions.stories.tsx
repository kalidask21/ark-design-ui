import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button, IconButton, Badge, BagIcon, HeartIcon, SearchIcon, PlusIcon } from "@kalidask/ark-ui";

const meta: Meta<typeof Button> = {
  title: "Components/Actions/Button",
  component: Button,
  args: { children: "Add to bag", variant: "primary", size: "md", onClick: fn() },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "outline", "ghost", "link"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="sb-stack">
      <div className="sb-row">
        <Button {...args} variant="primary">Add to bag</Button>
        <Button {...args} variant="outline" iconEnd={<HeartIcon size={20} />}>Favourite</Button>
        <Button {...args} variant="ghost">Size guide</Button>
        <Button {...args} variant="link">Find in store</Button>
      </div>
      <div className="sb-row sb-on-surface">
        <Button {...args} variant="secondary">Shop women</Button>
        <Button {...args} variant="primary">Shop men</Button>
      </div>
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="sb-row">
      <Button {...args} size="sm">Small</Button>
      <Button {...args} size="md">Medium</Button>
      <Button {...args} size="lg">Large</Button>
    </div>
  ),
};

export const States: Story = {
  render: (args) => (
    <div className="sb-row">
      <Button {...args} iconStart={<PlusIcon size={18} />}>With icon</Button>
      <Button {...args} loading>Adding</Button>
      <Button {...args} disabled>Sold out</Button>
      <Button {...args} variant="outline" disabled>Unavailable</Button>
    </div>
  ),
};

export const FullWidth: Story = { args: { fullWidth: true, size: "lg" }, decorators: [(S) => <div className="sb-narrow"><S /></div>] };

export const AsLink: Story = { render: (args) => <Button {...args} asChild variant="outline"><a href="#shop">Shop all</a></Button> };

/** Clicks run normally, and are ignored while loading. */
export const LoadingBlocksClicks: Story = {
  args: { loading: true },
  play: async ({ args, canvasElement }) => {
    const btn = within(canvasElement).getByRole("button");
    await expect(btn).toHaveAttribute("aria-busy", "true");
    await userEvent.click(btn);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const IconButtons: StoryObj<typeof IconButton> = {
  render: () => (
    <div className="sb-row">
      <IconButton label="Search"><SearchIcon /></IconButton>
      <IconButton label="Favourites" variant="filled"><HeartIcon /></IconButton>
      <IconButton label="Bag" count={3}><BagIcon /></IconButton>
      <IconButton label="Bag" variant="outline" count={128}><BagIcon /></IconButton>
    </div>
  ),
};

export const Badges: StoryObj<typeof Badge> = {
  render: () => (
    <div className="sb-stack">
      <div className="sb-row">
        <Badge variant="text" tone="new">Just in</Badge>
        <Badge variant="text" tone="sale">Sale</Badge>
        <Badge variant="text" tone="member">Member price</Badge>
        <Badge variant="text" tone="success">Sustainable materials</Badge>
        <Badge variant="text" tone="muted">Coming soon</Badge>
      </div>
      <div className="sb-row sb-on-surface">
        <Badge>Bestseller</Badge>
        <Badge tone="sale">-30%</Badge>
        <Badge tone="new">New</Badge>
        <Badge tone="member">Members</Badge>
        <Badge tone="muted">Sold out</Badge>
      </div>
      <div className="sb-row">
        <Badge variant="outline">Online only</Badge>
        <Badge variant="outline" tone="sale">Final sale</Badge>
      </div>
    </div>
  ),
};
