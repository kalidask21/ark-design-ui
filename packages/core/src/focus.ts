/** Focus helpers shared by FocusScope, RovingFocus and every overlay. */

const CANDIDATES = [
  "a[href]",
  "area[href]",
  "button",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "iframe",
  "audio[controls]",
  "video[controls]",
  "summary",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]",
].join(",");

function isHiddenByStyle(el: Element): boolean {
  for (let node: Element | null = el; node; node = node.parentElement) {
    if ((node as HTMLElement).hidden || node.hasAttribute("inert")) return true;
    const style = node.ownerDocument.defaultView?.getComputedStyle(node);
    if (style && (style.display === "none" || style.visibility === "hidden")) return true;
  }
  return false;
}

/** Can this element take focus at all (click or script), ignoring tab order? */
export function isFocusable(el: Element): el is HTMLElement {
  if (!(el instanceof el.ownerDocument.defaultView!.HTMLElement)) return false;
  if (!el.matches(CANDIDATES)) return false;
  if ((el as HTMLButtonElement).disabled) return false;
  if (el.closest("fieldset[disabled]") && !el.closest("legend")) return false;
  return !isHiddenByStyle(el);
}

/** Is this element reachable with the Tab key? */
export function isTabbable(el: Element): el is HTMLElement {
  if (!isFocusable(el)) return false;
  const tabIndexAttr = el.getAttribute("tabindex");
  if (tabIndexAttr !== null && Number(tabIndexAttr) < 0) return false;
  // Radio groups: only the checked radio (or the first if none) is tabbable.
  if (el instanceof HTMLInputElement && el.type === "radio" && el.name) {
    const group = Array.from(
      (el.form ?? el.ownerDocument).querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${CSS.escape(el.name)}"]`),
    );
    const checked = group.find((r) => r.checked);
    return checked ? checked === el : group[0] === el;
  }
  return true;
}

/** All tabbable descendants of `container`, in tab order (positive tabindex first, then DOM order). */
export function getTabbables(container: ParentNode): HTMLElement[] {
  const all = Array.from(container.querySelectorAll(CANDIDATES)).filter(isTabbable) as HTMLElement[];
  const positive = all
    .filter((el) => el.tabIndex > 0)
    .sort((a, b) => a.tabIndex - b.tabIndex);
  return [...positive, ...all.filter((el) => el.tabIndex <= 0)];
}

/** Focus the first element of `candidates` that actually accepts focus. Returns whether one did. */
export function focusFirst(candidates: Iterable<HTMLElement | null | undefined>, options?: FocusOptions): boolean {
  for (const el of candidates) {
    if (!el) continue;
    const doc = el.ownerDocument;
    el.focus(options);
    if (doc.activeElement === el) return true;
  }
  return false;
}

/** The deepest focused element, looking through shadow roots. */
export function getActiveElement(doc: Document = document): Element | null {
  let active: Element | null = doc.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}
