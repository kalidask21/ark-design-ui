import * as React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, act, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Sheet } from "@kalidask/ark-headless";
import {
  AppShell,
  SkipLink,
  Header,
  AnnouncementBar,
  NavigationMenu,
  MobileNav,
  SideNav,
  Footer,
  useSubscribeForm,
  FloatingMenu,
  BackToTop,
} from "./index";

const raf = () => act(() => new Promise((r) => requestAnimationFrame(() => r(undefined))));
const tick = () => act(() => new Promise((r) => setTimeout(r, 5)));
function scrollTo(y: number) {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  window.dispatchEvent(new Event("scroll"));
}
function mockMatchMedia(matches: (q: string) => boolean) {
  window.matchMedia = ((q: string) => ({ matches: matches(q), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
}
afterEach(() => {
  vi.useRealTimers();
  // @ts-expect-error reset between tests
  delete window.matchMedia;
  Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
});

describe("Sheet", () => {
  it("opens from the trigger, traps focus, closes on Escape and returns focus", async () => {
    const user = userEvent.setup();
    render(
      <Sheet.Root>
        <Sheet.Trigger>Bag</Sheet.Trigger>
        <Sheet.Portal>
          <Sheet.Overlay />
          <Sheet.Content side="right">
            <Sheet.Title>Your bag</Sheet.Title>
            <Sheet.Description>2 items</Sheet.Description>
            <button>Checkout</button>
            <Sheet.Close>Close</Sheet.Close>
          </Sheet.Content>
        </Sheet.Portal>
      </Sheet.Root>,
    );
    await user.click(screen.getByRole("button", { name: "Bag" }));
    const dialog = screen.getByRole("dialog", { name: "Your bag" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("2 items");
    expect(dialog).toHaveAttribute("data-side", "right");
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByRole("button", { name: "Checkout" })).toHaveFocus();
    await tick();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(screen.getByRole("button", { name: "Bag" })).toHaveFocus());
    expect(document.body.style.overflow).toBe("");
  });
});

describe("AppShell + SkipLink", () => {
  it("skip link focuses main; root reflects sidebar state", async () => {
    render(
      <AppShell.Root defaultSidebarCollapsed data-testid="shell">
        <SkipLink />
        <AppShell.Sidebar aria-label="Account" />
        <AppShell.Main>content</AppShell.Main>
      </AppShell.Root>,
    );
    expect(screen.getByTestId("shell")).toHaveAttribute("data-sidebar", "collapsed");
    await userEvent.click(screen.getByRole("link", { name: "Skip to content" }));
    expect(screen.getByRole("main")).toHaveFocus();
  });
});

describe("Header", () => {
  it("top → pinned → hidden on scroll down → pinned on scroll up", async () => {
    render(<Header.Root data-testid="h">logo</Header.Root>);
    const h = screen.getByTestId("h");
    expect(h).toHaveAttribute("data-state", "top");
    scrollTo(40);
    await raf();
    expect(h).toHaveAttribute("data-state", "pinned");
    scrollTo(400);
    await raf();
    expect(h).toHaveAttribute("data-state", "hidden");
    scrollTo(300);
    await raf();
    expect(h).toHaveAttribute("data-state", "pinned");
  });
  it("never hides while pinned", async () => {
    render(<Header.Root pinned data-testid="h" />);
    scrollTo(100);
    await raf();
    scrollTo(900);
    await raf();
    expect(screen.getByTestId("h")).toHaveAttribute("data-state", "pinned");
  });
});

describe("AnnouncementBar", () => {
  it("rotates, pauses on hover, navigates manually", async () => {
    vi.useFakeTimers();
    render(
      <AnnouncementBar.Root count={3} interval={1000} data-testid="bar">
        <AnnouncementBar.Item index={0}>Free shipping</AnnouncementBar.Item>
        <AnnouncementBar.Item index={1}>Members early access</AnnouncementBar.Item>
        <AnnouncementBar.Item index={2}>Free returns</AnnouncementBar.Item>
        <AnnouncementBar.Next>›</AnnouncementBar.Next>
      </AnnouncementBar.Root>,
    );
    const active = () => document.querySelector('[data-part="item"][data-state="active"]')?.textContent;
    expect(active()).toBe("Free shipping");
    expect(screen.getByText("Members early access").closest("[data-part=item]")).toHaveAttribute("inert");
    await act(async () => vi.advanceTimersByTime(1000));
    expect(active()).toBe("Members early access");
    fireEvent.pointerEnter(screen.getByTestId("bar"));
    await act(async () => vi.advanceTimersByTime(3000));
    expect(active()).toBe("Members early access");
    fireEvent.click(screen.getByRole("button", { name: "Next announcement" }));
    expect(active()).toBe("Free returns");
    vi.useRealTimers();
  });
});

describe("NavigationMenu", () => {
  function Menu() {
    return (
      <>
        <NavigationMenu.Root>
          <NavigationMenu.List>
            <NavigationMenu.Item value="men">
              <NavigationMenu.Trigger>Men</NavigationMenu.Trigger>
              <NavigationMenu.Content>
                <NavigationMenu.Link href="#shoes">Shoes</NavigationMenu.Link>
                <NavigationMenu.Link href="#tops">Tops</NavigationMenu.Link>
              </NavigationMenu.Content>
            </NavigationMenu.Item>
            <NavigationMenu.Item value="women">
              <NavigationMenu.Trigger>Women</NavigationMenu.Trigger>
              <NavigationMenu.Content>
                <NavigationMenu.Link href="#leggings">Leggings</NavigationMenu.Link>
              </NavigationMenu.Content>
            </NavigationMenu.Item>
          </NavigationMenu.List>
        </NavigationMenu.Root>
        <button>page</button>
      </>
    );
  }

  it("click toggles; only one panel open at a time", async () => {
    const user = userEvent.setup();
    render(<Menu />);
    const men = screen.getByRole("button", { name: "Men" });
    await user.click(men);
    expect(men).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Shoes" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Women" }));
    expect(men).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Shoes" })).toBeNull();
    expect(screen.getByRole("link", { name: "Leggings" })).toBeInTheDocument();
  });

  it("ArrowDown opens and focuses the first link; Escape closes back to the trigger", async () => {
    const user = userEvent.setup();
    render(<Menu />);
    screen.getByRole("button", { name: "Men" }).focus();
    await user.keyboard("{ArrowDown}");
    await raf();
    expect(screen.getByRole("link", { name: "Shoes" })).toHaveFocus();
    await tick();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("link", { name: "Shoes" })).toBeNull();
    expect(screen.getByRole("button", { name: "Men" })).toHaveFocus();
  });

  it("hover opens after the intent delay (mouse only)", async () => {
    vi.useFakeTimers();
    render(<Menu />);
    const men = screen.getByRole("button", { name: "Men" });
    fireEvent.pointerEnter(men, { pointerType: "mouse" });
    expect(men).toHaveAttribute("aria-expanded", "false");
    await act(async () => vi.advanceTimersByTime(200));
    expect(men).toHaveAttribute("aria-expanded", "true");
    fireEvent.pointerEnter(screen.getByRole("button", { name: "Women" }), { pointerType: "mouse" });
    await act(async () => vi.advanceTimersByTime(0));
    expect(screen.getByRole("button", { name: "Women" })).toHaveAttribute("aria-expanded", "true");
    vi.useRealTimers();
  });

  it("outside click closes", async () => {
    const user = userEvent.setup();
    render(<Menu />);
    await user.click(screen.getByRole("button", { name: "Men" }));
    await tick();
    await user.click(screen.getByRole("button", { name: "page" }));
    expect(screen.getByRole("button", { name: "Men" })).toHaveAttribute("aria-expanded", "false");
  });
});

describe("MobileNav", () => {
  it("drills down and back, and resets on close", async () => {
    const user = userEvent.setup();
    render(
      <MobileNav.Root>
        <Sheet.Trigger>Menu</Sheet.Trigger>
        <Sheet.Portal>
          <Sheet.Content side="left">
            <Sheet.Title>Menu</Sheet.Title>
            <MobileNav.Panel id="root" label="Menu">
              <MobileNav.SubmenuTrigger to="men">Men</MobileNav.SubmenuTrigger>
            </MobileNav.Panel>
            <MobileNav.Panel id="men" label="Men">
              <MobileNav.Back>Back</MobileNav.Back>
              <MobileNav.Link href="#running">Running</MobileNav.Link>
            </MobileNav.Panel>
          </Sheet.Content>
        </Sheet.Portal>
      </MobileNav.Root>,
    );
    await user.click(screen.getByRole("button", { name: "Menu" }));
    // Hidden panels have no accessible name in Testing Library, so select by attribute.
    const panel = (name: string) => document.querySelector(`[data-part="panel"][aria-label="${name}"]`)!;
    expect(panel("Menu")).toHaveAttribute("data-state", "active");
    expect(panel("Men")).toHaveAttribute("data-state", "ahead");
    await user.click(screen.getByRole("button", { name: "Men" }));
    expect(panel("Men")).toHaveAttribute("data-state", "active");
    expect(panel("Men")).toHaveAttribute("data-direction", "forward");
    expect(panel("Menu")).toHaveAttribute("data-state", "behind");
    await waitFor(() => expect(screen.getByRole("button", { name: "Back" })).toHaveFocus());
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(panel("Menu")).toHaveAttribute("data-state", "active");
    await user.click(screen.getByRole("button", { name: "Men" }));
    await user.click(screen.getByRole("link", { name: "Running" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

describe("SideNav", () => {
  it("sections toggle; rail mode hides content and expands on section click", async () => {
    const user = userEvent.setup();
    render(
      <SideNav.Root aria-label="Account" defaultOpenSections={["orders"]} data-testid="nav">
        <SideNav.CollapseToggle />
        <SideNav.Section value="orders">
          <SideNav.SectionTrigger>Orders</SideNav.SectionTrigger>
          <SideNav.SectionContent>
            <SideNav.Item href="#recent" active label="Recent orders">Recent orders</SideNav.Item>
          </SideNav.SectionContent>
        </SideNav.Section>
      </SideNav.Root>,
    );
    const trigger = screen.getByRole("button", { name: "Orders" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Recent orders" })).toHaveAttribute("aria-current", "page");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Recent orders" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(screen.getByTestId("nav")).toHaveAttribute("data-collapsed");
    await user.click(trigger);
    expect(screen.getByTestId("nav")).not.toHaveAttribute("data-collapsed");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("persists open sections", async () => {
    localStorage.clear();
    const user = userEvent.setup();
    const ui = () => (
      <SideNav.Root persistKey="sidenav-test">
        <SideNav.Section value="help">
          <SideNav.SectionTrigger>Help</SideNav.SectionTrigger>
          <SideNav.SectionContent>faq</SideNav.SectionContent>
        </SideNav.Section>
      </SideNav.Root>
    );
    const { unmount } = render(ui());
    await user.click(screen.getByRole("button", { name: "Help" }));
    unmount();
    render(ui());
    expect(screen.getByRole("button", { name: "Help" })).toHaveAttribute("aria-expanded", "true");
  });
});

describe("Footer", () => {
  const ui = () => (
    <Footer.Root>
      <Footer.Section value="help">
        <Footer.SectionTrigger>Help</Footer.SectionTrigger>
        <Footer.SectionContent><a href="#returns">Returns</a></Footer.SectionContent>
      </Footer.Section>
      <Footer.Section value="about">
        <Footer.SectionTrigger>About</Footer.SectionTrigger>
        <Footer.SectionContent><a href="#careers">Careers</a></Footer.SectionContent>
      </Footer.Section>
    </Footer.Root>
  );
  it("desktop: plain headings, all columns open", () => {
    mockMatchMedia(() => true);
    render(ui());
    expect(screen.getByRole("heading", { name: "Help" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("link", { name: "Returns" })).toBeVisible();
  });
  it("phone: accordion, one section at a time", async () => {
    mockMatchMedia(() => false);
    const user = userEvent.setup();
    render(ui());
    expect(screen.queryByRole("link", { name: "Returns" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Help" }));
    expect(screen.getByRole("link", { name: "Returns" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "About" }));
    expect(screen.queryByRole("link", { name: "Returns" })).toBeNull();
    expect(screen.getByRole("link", { name: "Careers" })).toBeVisible();
  });
});

describe("useSubscribeForm", () => {
  function Newsletter({ onSubscribe }: { onSubscribe: (e: string) => Promise<void> }) {
    const f = useSubscribeForm({ onSubscribe });
    return (
      <form {...f.getFormProps()}>
        <label htmlFor={f.getInputProps().id}>Email</label>
        <input {...f.getInputProps()} />
        <button {...f.getButtonProps()}>Sign up</button>
        <p {...f.getMessageProps()}>{f.status === "success" ? "You're in." : f.error}</p>
      </form>
    );
  }
  it("validates, submits and reports success or failure", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi.fn().mockRejectedValueOnce(new Error("Already subscribed")).mockResolvedValue(undefined);
    render(<Newsletter onSubscribe={onSubscribe} />);
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter your email address.");
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    await user.type(screen.getByLabelText("Email"), "kk@example.com");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Already subscribed");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(await screen.findByRole("status")).toHaveTextContent("You're in.");
    expect(onSubscribe).toHaveBeenLastCalledWith("kk@example.com");
  });
});

describe("FloatingMenu", () => {
  it("opens with keyboard, arrows move, Escape returns, selecting closes", async () => {
    const user = userEvent.setup();
    const onChat = vi.fn();
    render(
      <FloatingMenu.Root>
        <FloatingMenu.Trigger>Help</FloatingMenu.Trigger>
        <FloatingMenu.Content>
          <FloatingMenu.Item index={0} onSelect={onChat}>Chat</FloatingMenu.Item>
          <FloatingMenu.Item index={1}>Find a store</FloatingMenu.Item>
          <FloatingMenu.Item index={2}>Size help</FloatingMenu.Item>
        </FloatingMenu.Content>
      </FloatingMenu.Root>,
    );
    screen.getByRole("button", { name: "Help" }).focus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Size help" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Chat" })).toHaveFocus(); // loops
    await tick();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(screen.getByRole("button", { name: "Help" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Help" }));
    await user.click(screen.getByRole("menuitem", { name: "Chat" }));
    expect(onChat).toHaveBeenCalled();
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("BackToTop", () => {
  it("appears after scrolling and scrolls up", async () => {
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
    render(<><main id="main" /><BackToTop showAfter={300} /></>);
    const btn = document.querySelector<HTMLButtonElement>('[data-part="back-to-top"]')!;
    expect(btn).toHaveAttribute("aria-label", "Back to top");
    expect(btn).toHaveAttribute("data-state", "hidden");
    scrollTo(800);
    await raf();
    expect(btn).toHaveAttribute("data-state", "visible");
    fireEvent.click(btn);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    expect(screen.getByRole("main")).toHaveFocus();
  });
});
