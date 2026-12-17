import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { PreferencesDrawer, type Preferences, type Profile } from "@kalidask/ark-retaillens";
import { withRetailLens } from "./decorator";

const empty: Preferences = { displayName: "", departments: [], interests: [], styles: [], brands: [], colors: [], minPriceCents: null, maxPriceCents: null };
const saved: Profile = { id: "demo", revision: 3, preferences: { ...empty, departments: ["men"], interests: ["running", "hiking"] } };

function Harness({ profile, initial }: { profile: Profile | null; initial: Preferences }) {
  const [open, setOpen] = useState(true);
  const [prefs, setPrefs] = useState(initial);
  const [personalized, setPersonalized] = useState(true);
  return (
    <>
      <button className="button" onClick={() => setOpen(true)}>Open preferences</button>
      <PreferencesDrawer
        open={open}
        profile={profile}
        preferences={prefs}
        personalized={personalized}
        busy={false}
        onPreferencesChange={setPrefs}
        onPersonalizedChange={setPersonalized}
        onSave={fn()}
        onDelete={fn()}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
const meta = {
  title: "RetailLens/Preferences",
  decorators: [withRetailLens],
  parameters: {
    docs: {
      description: {
        component: "Right-side sheet on a native modal <dialog> (focus trap, Escape, inert page). Lists accept typed comma-separated values or suggested chips, validate the API caps (20 items, 60 characters) inline, and deleting the profile asks for confirmation.",
      },
      story: { inline: false, iframeHeight: 820 },
    },
  },
} satisfies Meta;
export default meta;

export const NewProfile: StoryObj = {
  render: () => <Harness profile={null} initial={empty} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement.ownerDocument.body);
    await userEvent.click(c.getByRole("button", { name: "running" }));
    await expect(c.getByRole("textbox", { name: "interests" })).toHaveValue("running");
    await expect(c.getByRole("button", { name: "Save demo preferences" })).toBeEnabled();
  },
};
export const SavedProfile: StoryObj = {
  render: () => <Harness profile={saved} initial={saved.preferences} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement.ownerDocument.body);
    await expect(c.getByRole("button", { name: "Saved" })).toBeDisabled();
    await userEvent.click(c.getByRole("button", { name: "Reset & delete demo profile" }));
    // The sheet fades in over 260ms; wait for it rather than asserting mid-animation.
    await waitFor(() => expect(c.getByRole("button", { name: "Delete profile" })).toBeVisible());
  },
};
