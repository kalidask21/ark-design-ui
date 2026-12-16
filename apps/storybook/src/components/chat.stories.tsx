import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import { ChatWidget, createDemoAdapter, type ChatAdapter } from "@kalidask/ark-ui";

const demo = createDemoAdapter();
const SUGGESTIONS = ["Which size should I get?", "When will my order arrive?", "How do returns work?"];

const meta: Meta<typeof ChatWidget> = {
  title: "Components/Chat/Floating chat",
  component: ChatWidget,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "A floating chat button that opens a panel with streaming replies, a typing indicator, quick replies, voice input (Chrome, Edge, Safari) and optional read-aloud. Drag the button to move it, or use Alt+arrow keys. For pages without React, use the `ark-chat.js` script embed (see the Introduction page).",
      },
      story: { inline: false, iframeHeight: 720 },
    },
  },
  args: {
    adapter: demo,
    title: "Ask us anything",
    subtitle: "Usually replies in seconds",
    greeting: "Hi! I can help with sizing, orders, shipping and returns.",
    suggestions: SUGGESTIONS,
    disclaimer: "Automated assistant. Ask for a person any time.",
    position: "right",
    draggable: true,
  },
  argTypes: { adapter: { control: false }, position: { control: "inline-radio", options: ["left", "right"] } },
  decorators: [(S) => <div style={{ minHeight: "100vh", padding: 40 }}><p className="sb-label">The page stays usable while the chat is open. Drag the round button to either side.</p><S /></div>],
};
export default meta;
type Story = StoryObj<typeof ChatWidget>;

export const Closed: Story = {};

export const Conversation: Story = {
  args: { defaultOpen: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "How do returns work?" }));
    await waitFor(() => expect(c.getByRole("log")).toHaveTextContent(/within 30 days/), { timeout: 5000 });
    await userEvent.type(c.getByRole("textbox", { name: "Message" }), "And shipping?{Enter}");
    await waitFor(() => expect(c.getByRole("log")).toHaveTextContent(/1–2 business days/), { timeout: 5000 });
  },
};

const failing: ChatAdapter = async () => {
  await new Promise((r) => setTimeout(r, 400));
  throw new Error("The assistant is unavailable (HTTP 503).");
};
export const ReplyFailed: Story = {
  args: { defaultOpen: true, adapter: failing, suggestions: [] },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByRole("textbox", { name: "Message" }), "Hello{Enter}");
    await expect(await c.findByRole("alert")).toHaveTextContent("HTTP 503");
  },
};

export const LeftSide: Story = { args: { position: "left", defaultOpen: true } };

export const Dark: Story = { args: { defaultOpen: true }, globals: { theme: "dark" } };
