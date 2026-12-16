import { describe, it, expect, vi } from "vitest";
import { mergeProps, composeEventHandlers, cx, dataAttrs, getTabbables, isTabbable, focusFirst, createLayerStack, createStore } from "./index";

describe("mergeProps", () => {
  it("chains handlers with the later (consumer) handler first", () => {
    const calls: string[] = [];
    const merged = mergeProps<{ onClick: (e: any) => void }>(
      { onClick: () => calls.push("component") },
      { onClick: () => calls.push("consumer") },
    );
    merged.onClick({ defaultPrevented: false });
    expect(calls).toEqual(["consumer", "component"]);
  });

  it("lets the consumer opt out with preventDefault", () => {
    const component = vi.fn();
    const merged = mergeProps<{ onKeyDown: (e: any) => void }>({ onKeyDown: component }, { onKeyDown: (e: any) => (e.defaultPrevented = true) });
    merged.onKeyDown({ defaultPrevented: false });
    expect(component).not.toHaveBeenCalled();
  });

  it("joins classNames, merges styles, later scalars win, undefined is ignored", () => {
    const m = mergeProps({ className: "a", style: { color: "red", margin: 0 }, id: "x", role: "button" }, { className: "b", style: { color: "blue" }, id: "y", role: undefined });
    expect(m).toEqual({ className: "a b", style: { color: "blue", margin: 0 }, id: "y", role: "button" });
  });
});

describe("composeEventHandlers", () => {
  it("can ignore defaultPrevented", () => {
    const ours = vi.fn();
    composeEventHandlers((e: any) => (e.defaultPrevented = true), ours, { checkDefaultPrevented: false })({ defaultPrevented: false });
    expect(ours).toHaveBeenCalledOnce();
  });
});

describe("cx / dataAttrs", () => {
  it("cx drops falsy parts", () => expect(cx("a", false, null, undefined, "b")).toBe("a b"));
  it("dataAttrs maps state to the styling contract", () => {
    expect(dataAttrs({ state: "open", disabled: true, highlighted: false, side: undefined, orientation: "horizontal", focusVisible: true })).toEqual({
      "data-state": "open",
      "data-disabled": "",
      "data-orientation": "horizontal",
      "data-focus-visible": "",
    });
  });
});

describe("focus helpers", () => {
  const html = `
    <div id="c">
      <button id="b1">one</button>
      <button id="b2" disabled>disabled</button>
      <a id="a1">no href</a>
      <a id="a2" href="#">link</a>
      <input id="i1" type="hidden" />
      <div id="d1" tabindex="-1">programmatic</div>
      <div id="d2" tabindex="0">tabbable div</div>
      <div hidden><button id="hb">hidden</button></div>
      <div style="display:none"><button id="nb">display none</button></div>
      <span id="p" tabindex="2">positive</span>
      <input type="radio" name="g" id="r1" /><input type="radio" name="g" id="r2" checked />
    </div>`;

  it("returns tabbables in tab order, skipping disabled, hidden and negative tabindex", () => {
    document.body.innerHTML = html;
    expect(getTabbables(document.getElementById("c")!).map((e) => e.id)).toEqual(["p", "b1", "a2", "d2", "r2"]);
    expect(isTabbable(document.getElementById("d1")!)).toBe(false);
  });

  it("focusFirst skips elements that can't take focus", () => {
    document.body.innerHTML = html;
    const ok = focusFirst([document.getElementById("b2") as HTMLElement, null, document.getElementById("a2") as HTMLElement]);
    expect(ok).toBe(true);
    expect(document.activeElement?.id).toBe("a2");
  });
});

describe("layer stack", () => {
  it("tracks the top layer and modal blocking", () => {
    const s = createLayerStack();
    const listener = vi.fn();
    s.subscribe(listener);
    const a = { id: "a" }, b = { id: "b", modal: true }, c = { id: "c" };
    s.push(a); s.push(b); const popC = s.push(c);
    expect(s.top()?.id).toBe("c");
    expect(s.isBlockedBelowModal(a)).toBe(true);
    expect(s.isBlockedBelowModal(c)).toBe(false);
    expect(s.hasModal()).toBe(true);
    popC();
    expect(s.isTop(b)).toBe(true);
    s.remove(b);
    expect(s.hasModal()).toBe(false);
    expect(listener).toHaveBeenCalledTimes(5);
  });
});

describe("store", () => {
  it("notifies only on change", () => {
    const store = createStore({ count: 0 }, (a, b) => a.count === b.count);
    const listener = vi.fn();
    store.subscribe(listener);
    store.set((s) => ({ count: s.count + 1 }));
    store.set({ count: 1 });
    expect(store.get().count).toBe(1);
    expect(listener).toHaveBeenCalledOnce();
  });
});
