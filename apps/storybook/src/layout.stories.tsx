import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, screen, waitFor } from "storybook/test";
import { SiteHeader, SiteFooter, IconButton, HeartIcon, CartProvider, CartDrawer } from "@kalidask/ark-ui";
import { SideNav, FloatingMenu, BackToTop } from "@kalidask/ark-layout";
import { NAV, FOOTER, Logo, lineImage, SAMPLE_LINES } from "./site";

const meta: Meta = { title: "Layout", parameters: { layout: "fullscreen" } };
export default meta;

export const Header: StoryObj<typeof SiteHeader> = {
  name: "Site header",
  render: () => (
    <CartProvider defaultLines={SAMPLE_LINES}>
      <SiteHeader
        logo={<Logo />}
        homeHref="#"
        nav={NAV}
        announcements={["Free shipping on orders over $75", "Free returns within 30 days"]}
        onSearch={() => {}}
        actions={<><IconButton label="Favourites"><HeartIcon /></IconButton><CartDrawer renderImage={lineImage} freeShippingThreshold={7500} /></>}
      />
      <main id="main" style={{ height: 1600, padding: 40 }}>
        <p className="sb-label">Scroll down: the header slides away, and comes back when you scroll up. Hover or click Women for the mega menu. Narrow the window for the mobile menu.</p>
      </main>
    </CartProvider>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const women = c.getByRole("button", { name: "Women" });
    await userEvent.click(women);
    await expect(women).toHaveAttribute("aria-expanded", "true");
    // The panel fades in; wait for it rather than asserting mid-animation.
    await waitFor(() => expect(c.getByRole("link", { name: "Leggings" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await expect(women).toHaveAttribute("aria-expanded", "false");
  },
};

export const MobileHeader: StoryObj<typeof SiteHeader> = {
  name: "Site header: phone",
  globals: { viewport: { value: "mobile2", isRotated: false } },
  render: Header.render,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const menu = c.queryByRole("button", { name: "Menu" });
    if (!menu || !menu.checkVisibility()) return; // wide canvas: the mega menu is showing instead
    await userEvent.click(menu);
    await userEvent.click(await screen.findByRole("button", { name: "Women" }));
    await expect(await screen.findByRole("button", { name: "All" })).toBeInTheDocument();
  },
};

export const Footer: StoryObj<typeof SiteFooter> = {
  name: "Site footer",
  render: () => (
    <SiteFooter
      columns={FOOTER}
      onSubscribe={async (email) => {
        await new Promise((r) => setTimeout(r, 500));
        if (email.endsWith("@example.com")) throw new Error("That address is already signed up.");
      }}
      legal={<><span>© 2026 Ark Movement, Inc.</span><a href="#privacy">Privacy</a><a href="#terms">Terms</a></>}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Sign up" }));
    await expect(c.getByText("Enter your email address.")).toBeInTheDocument();
  },
};

export const AccountSideNav: StoryObj = {
  name: "Side nav (unstyled)",
  parameters: { layout: "padded" },
  render: () => (
    <SideNav.Root aria-label="Account" defaultOpenSections={["orders"]} className="sb-plain sb-stack" style={{ maxWidth: 260 }}>
      <SideNav.CollapseToggle>Toggle rail</SideNav.CollapseToggle>
      <SideNav.Section value="orders">
        <SideNav.SectionTrigger>Orders</SideNav.SectionTrigger>
        <SideNav.SectionContent className="sb-stack" style={{ gap: 6, padding: "8px 0" }}>
          <SideNav.Item href="#recent" active label="Recent orders">Recent orders</SideNav.Item>
          <SideNav.Item href="#returns" label="Returns">Returns</SideNav.Item>
        </SideNav.SectionContent>
      </SideNav.Section>
      <SideNav.Section value="profile">
        <SideNav.SectionTrigger>Profile</SideNav.SectionTrigger>
        <SideNav.SectionContent className="sb-stack" style={{ gap: 6, padding: "8px 0" }}>
          <SideNav.Item href="#details" label="Details">Details</SideNav.Item>
          <SideNav.Item href="#addresses" label="Addresses">Addresses</SideNav.Item>
        </SideNav.SectionContent>
      </SideNav.Section>
    </SideNav.Root>
  ),
};

export const HelpMenu: StoryObj = {
  name: "Floating help menu (unstyled)",
  parameters: { layout: "padded" },
  render: () => (
    <div style={{ minHeight: 240 }}>
      <FloatingMenu.Root className="sb-plain" style={{ display: "inline-flex", flexDirection: "column-reverse", gap: 8 }}>
        <FloatingMenu.Trigger>Help</FloatingMenu.Trigger>
        <FloatingMenu.Content className="sb-stack" style={{ gap: 6 }}>
          <FloatingMenu.Item index={0}>Chat with us</FloatingMenu.Item>
          <FloatingMenu.Item index={1}>Find a store</FloatingMenu.Item>
          <FloatingMenu.Item index={2}>Size help</FloatingMenu.Item>
        </FloatingMenu.Content>
      </FloatingMenu.Root>
      <BackToTop showAfter={0} className="sb-plain">Back to top</BackToTop>
    </div>
  ),
};
