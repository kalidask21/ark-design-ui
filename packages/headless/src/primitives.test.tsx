import * as React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, act, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import {
  Slot,
  Slottable,
  Primitive,
  Portal,
  Presence,
  FocusScope,
  DismissableLayer,
  RovingFocusGroup,
  RovingFocusItem,
  VisuallyHidden,
  useControllableState,
} from "./index";

async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, { rules: { region: { enabled: false }, "color-contrast": { enabled: false } } });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

describe("useControllableState", () => {
  function Counter(props: { value?: number; onChange?: (v: number) => void }) {
    const [v, set] = useControllableState({ prop: props.value, defaultProp: 0, onChange: props.onChange });
    return <button onClick={() => set((p) => p + 1)}>{v}</button>;
  }
  it("works uncontrolled", async () => {
    const onChange = vi.fn();
    render(<Counter onChange={onChange} />);
    await userEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveTextContent("1");
    expect(onChange).toHaveBeenCalledWith(1);
  });
  it("works controlled (value only changes when the parent says so)", async () => {
    const onChange = vi.fn();
    render(<Counter value={5} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveTextContent("5");
    expect(onChange).toHaveBeenCalledWith(6);
  });
});

describe("Slot / asChild", () => {
  it("merges props, classNames, handlers and refs onto the child; child handler runs first", async () => {
    const calls: string[] = [];
    const ref = React.createRef<HTMLElement>();
    render(
      <Slot ref={ref} className="from-slot" aria-haspopup="dialog" onClick={() => calls.push("slot")}>
        <a href="#x" className="from-child" onClick={() => calls.push("child")}>Open</a>
      </Slot>,
    );
    const link = screen.getByRole("link", { name: "Open" });
    expect(link).toHaveClass("from-slot", "from-child");
    expect(link).toHaveAttribute("aria-haspopup", "dialog");
    expect(ref.current).toBe(link);
    await userEvent.click(link);
    expect(calls).toEqual(["child", "slot"]);
  });

  it("child can opt out of slot behaviour with preventDefault", async () => {
    const slotHandler = vi.fn();
    render(
      <Slot onClick={slotHandler}>
        <button onClick={(e) => e.preventDefault()}>x</button>
      </Slot>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(slotHandler).not.toHaveBeenCalled();
  });

  it("Slottable picks the host when there are siblings", () => {
    render(
      <Slot data-testid="host">
        <span>icon</span>
        <Slottable><button>label</button></Slottable>
      </Slot>,
    );
    const host = screen.getByTestId("host");
    expect(host.tagName).toBe("BUTTON");
    expect(host).toHaveTextContent("iconlabel");
  });

  it("Primitive renders its tag, or the child with asChild", () => {
    render(
      <>
        <Primitive.nav aria-label="Main" />
        <Primitive.button asChild><a href="#">as link</a></Primitive.button>
      </>,
    );
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "as link" })).toBeInTheDocument();
  });
});

describe("Portal", () => {
  it("renders into document.body (outside the parent)", () => {
    const { container } = render(<div><Portal><p>teleported</p></Portal></div>);
    const p = screen.getByText("teleported");
    expect(container.contains(p)).toBe(false);
    expect(p.closest("[data-ark-portal]")?.parentElement).toBe(document.body);
  });
  it("renders into a custom container", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    render(<Portal container={host}><p>here</p></Portal>);
    expect(host).toHaveTextContent("here");
    host.remove();
  });
});

describe("Presence", () => {
  function Box({ open }: { open: boolean }) {
    return (
      <Presence present={open}>
        <div data-testid="box" data-state={open ? "open" : "closed"} />
      </Presence>
    );
  }
  it("unmounts immediately when there is no exit animation", async () => {
    const { rerender } = render(<Box open />);
    expect(screen.getByTestId("box")).toHaveAttribute("data-state", "open");
    rerender(<Box open={false} />);
    await waitFor(() => expect(screen.queryByTestId("box")).toBeNull());
  });

  it("waits for the exit animation to end", async () => {
    vi.useFakeTimers();
    const spy = vi.spyOn(window, "getComputedStyle").mockImplementation(
      () => ({ display: "block", animationName: "fade-out", animationDuration: "0.2s", animationDelay: "0s", transitionDuration: "0s", transitionDelay: "0s" }) as unknown as CSSStyleDeclaration,
    );
    const { rerender } = render(<Box open />);
    rerender(<Box open={false} />);
    await act(async () => {});
    const box = screen.getByTestId("box");
    expect(box).toHaveAttribute("data-state", "closed"); // still mounted, animating out
    act(() => {
      fireEvent.animationEnd(box);
    });
    expect(screen.queryByTestId("box")).toBeNull();
    spy.mockRestore();
    vi.useRealTimers();
  });

  it("falls back to a timeout if animationend never fires", async () => {
    vi.useFakeTimers();
    const spy = vi.spyOn(window, "getComputedStyle").mockImplementation(
      () => ({ display: "block", animationName: "none", animationDuration: "0s", animationDelay: "0s", transitionDuration: "150ms", transitionDelay: "0s" }) as unknown as CSSStyleDeclaration,
    );
    const { rerender } = render(<Box open />);
    rerender(<Box open={false} />);
    await act(async () => {});
    expect(screen.getByTestId("box")).toBeInTheDocument();
    await act(async () => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.queryByTestId("box")).toBeNull();
    spy.mockRestore();
    vi.useRealTimers();
  });
});

describe("FocusScope", () => {
  function Trap({ open }: { open: boolean }) {
    return (
      <>
        <button>outside before</button>
        {open && (
          <FocusScope trapped loop aria-label="trap">
            <button>first</button>
            <input aria-label="middle" />
            <button>last</button>
          </FocusScope>
        )}
        <button>outside after</button>
      </>
    );
  }

  it("focuses the first tabbable on mount and wraps Tab both ways", async () => {
    const user = userEvent.setup();
    render(<Trap open />);
    expect(screen.getByRole("button", { name: "first" })).toHaveFocus();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "last" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "first" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "last" })).toHaveFocus();
  });

  it("pulls focus back when something outside is focused", async () => {
    render(<Trap open />);
    act(() => screen.getByRole("button", { name: "outside after" }).focus());
    expect(screen.getByRole("button", { name: "first" })).toHaveFocus();
  });

  it("prefers [data-autofocus] and restores focus on unmount", async () => {
    vi.useFakeTimers();
    function App({ open }: { open: boolean }) {
      return (
        <>
          <button>opener</button>
          {open && (
            <FocusScope>
              <button>a</button>
              <button data-autofocus>b</button>
            </FocusScope>
          )}
        </>
      );
    }
    const { rerender } = render(<App open={false} />);
    act(() => screen.getByRole("button", { name: "opener" }).focus());
    rerender(<App open />);
    expect(screen.getByRole("button", { name: "b" })).toHaveFocus();
    rerender(<App open={false} />);
    act(() => {
      vi.runAllTimers();
    });
    expect(screen.getByRole("button", { name: "opener" })).toHaveFocus();
    vi.useRealTimers();
  });

  it("onMountAutoFocus can prevent auto-focus", () => {
    render(
      <FocusScope onMountAutoFocus={(e) => e.preventDefault()}>
        <button>a</button>
      </FocusScope>,
    );
    expect(screen.getByRole("button", { name: "a" })).not.toHaveFocus();
  });
});

describe("DismissableLayer", () => {
  const tick = () => act(() => new Promise((r) => setTimeout(r, 1)));

  it("dismisses on Escape and on pointer down outside", async () => {
    const onDismiss = vi.fn();
    render(
      <>
        <button>outside</button>
        <DismissableLayer onDismiss={onDismiss}><button>inside</button></DismissableLayer>
      </>,
    );
    await tick();
    fireEvent.pointerDown(screen.getByRole("button", { name: "inside" }));
    expect(onDismiss).not.toHaveBeenCalled();
    fireEvent.pointerDown(screen.getByRole("button", { name: "outside" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it("consumer can keep it open with preventDefault", async () => {
    const onDismiss = vi.fn();
    render(
      <>
        <button>outside</button>
        <DismissableLayer onDismiss={onDismiss} onEscapeKeyDown={(e) => e.preventDefault()} onPointerDownOutside={(e) => e.preventDefault()} />
      </>,
    );
    await tick();
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.pointerDown(screen.getByRole("button", { name: "outside" }));
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("only the top layer reacts; clicks in a nested (portaled) layer don't close the parent", async () => {
    const parent = vi.fn();
    const child = vi.fn();
    function App({ nested }: { nested: boolean }) {
      return (
        <>
          <button>page</button>
          <DismissableLayer onDismiss={parent}>
            <button>parent content</button>
            {nested && (
              <Portal>
                <DismissableLayer onDismiss={child}><button>child content</button></DismissableLayer>
              </Portal>
            )}
          </DismissableLayer>
        </>
      );
    }
    const { rerender } = render(<App nested={false} />);
    await tick();
    rerender(<App nested />);
    await tick();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(child).toHaveBeenCalledTimes(1);
    expect(parent).not.toHaveBeenCalled();

    fireEvent.pointerDown(screen.getByRole("button", { name: "child content" }));
    expect(parent).not.toHaveBeenCalled();

    fireEvent.pointerDown(screen.getByRole("button", { name: "parent content" }));
    expect(child).toHaveBeenCalledTimes(2); // outside the child
    expect(parent).not.toHaveBeenCalled(); // inside the parent
  });

  it("modal layers block the page and ignore layers below them", async () => {
    const below = vi.fn();
    render(
      <>
        <DismissableLayer onDismiss={below}><button>below</button></DismissableLayer>
        <DismissableLayer disableOutsidePointerEvents data-testid="modal"><button>modal</button></DismissableLayer>
      </>,
    );
    await tick();
    expect(document.body.style.pointerEvents).toBe("none");
    expect(screen.getByTestId("modal").style.pointerEvents).toBe("auto");
    fireEvent.pointerDown(screen.getByRole("button", { name: "modal" }));
    expect(below).not.toHaveBeenCalled(); // blocked below the modal
  });
});

describe("RovingFocus", () => {
  function Toolbar(props: { orientation?: "horizontal" | "vertical"; loop?: boolean; dir?: "ltr" | "rtl" }) {
    return (
      <RovingFocusGroup role="toolbar" aria-label="Formatting" orientation={props.orientation ?? "horizontal"} loop={props.loop} dir={props.dir}>
        <RovingFocusItem asChild><button>Bold</button></RovingFocusItem>
        <RovingFocusItem asChild focusable={false}><button disabled>Italic</button></RovingFocusItem>
        <RovingFocusItem asChild active><button>Underline</button></RovingFocusItem>
        <RovingFocusItem asChild><button>Strike</button></RovingFocusItem>
      </RovingFocusGroup>
    );
  }
  const btn = (name: string) => screen.getByRole("button", { name });

  it("has exactly one tab stop, the active item", async () => {
    render(<Toolbar />);
    expect(btn("Underline")).toHaveAttribute("tabindex", "0");
    expect(btn("Bold")).toHaveAttribute("tabindex", "-1");
    await userEvent.tab();
    expect(btn("Underline")).toHaveFocus();
  });

  it("arrows skip disabled items, wrap, and Home/End jump", async () => {
    const user = userEvent.setup();
    render(<Toolbar />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(btn("Strike")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(btn("Bold")).toHaveFocus(); // wrapped
    await user.keyboard("{ArrowRight}");
    expect(btn("Underline")).toHaveFocus(); // skipped disabled Italic
    await user.keyboard("{Home}");
    expect(btn("Bold")).toHaveFocus();
    await user.keyboard("{End}");
    expect(btn("Strike")).toHaveFocus();
    expect(btn("Strike")).toHaveAttribute("tabindex", "0"); // remembers last focused
  });

  it("respects orientation, loop=false and rtl", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Toolbar orientation="vertical" loop={false} />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(btn("Underline")).toHaveFocus(); // horizontal arrows ignored
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(btn("Strike")).toHaveFocus(); // stops at the end
    unmount();
    render(<Toolbar dir="rtl" />);
    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(btn("Strike")).toHaveFocus(); // Left means next in rtl
  });

  it("passes axe", async () => {
    const { container } = render(<Toolbar />);
    await expectNoAxeViolations(container);
  });
});

describe("VisuallyHidden", () => {
  it("keeps the accessible name of an icon button", () => {
    render(<button><svg aria-hidden="true" /><VisuallyHidden>Close</VisuallyHidden></button>);
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });
});
