/**
 * Drop-in chat for any website, no build step and no React on the host page:
 *
 *   <script src="ark-chat.js" data-endpoint="/api/chat" data-title="Ask us anything" defer></script>
 *
 * Or mount it yourself:
 *
 *   <script src="ark-chat.js" data-manual></script>
 *   <script>const chat = ArkChat.mount({ endpoint: "/api/chat", theme: "auto" }); chat.open();</script>
 *
 * It renders inside a Shadow DOM, so the page's CSS can't restyle it and its CSS can't leak out.
 * Without an endpoint it runs the built-in demo replies.
 */
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { ChatWidget, httpChatAdapter, createDemoAdapter, type ChatAdapter } from "../src/chat";
import css from "../src/styles.css?text";

export interface MountOptions {
  /** POST endpoint on your server. Omit for demo replies. */
  endpoint?: string;
  /** Extra request headers (e.g. a CSRF token). Never put secret API keys here. */
  headers?: Record<string, string>;
  /** Or supply your own reply function. */
  adapter?: ChatAdapter;
  title?: string;
  subtitle?: string;
  greeting?: string;
  suggestions?: string[];
  placeholder?: string;
  position?: "left" | "right";
  /** "light", "dark" or "auto" (follows the visitor's system). Default "light". */
  theme?: "light" | "dark" | "auto";
  /** Brand colour for the button, your bubbles and the send button. */
  accent?: string;
  /** Text colour on the accent. Default white. */
  accentText?: string;
  voice?: boolean;
  readAloud?: boolean;
  /** BCP 47 language for speech, e.g. "en-GB". */
  lang?: string;
  draggable?: boolean;
  open?: boolean;
  disclaimer?: string;
  /** Remember the conversation and button position under this key. Default "ark-chat". Pass "" to turn off. */
  persistKey?: string;
  /** Load the Instrument Sans web font into the page. Default true. */
  loadFont?: boolean;
  /** Element to mount into. Default: a new element at the end of <body>. */
  target?: HTMLElement;
}

export interface ChatHandle {
  open(): void;
  close(): void;
  toggle(): void;
  destroy(): void;
}

const FONT_HREF = "https://fonts.googleapis.com/css2?family=Instrument+Sans:wdth,wght@75..100,400..700&display=swap";

function Embedded({ options, api }: { options: MountOptions; api: (set: (o: boolean | ((p: boolean) => boolean)) => void) => void }) {
  const [open, setOpen] = React.useState(!!options.open);
  React.useEffect(() => api(setOpen), [api]);
  const adapter = React.useMemo(
    () => options.adapter ?? (options.endpoint ? httpChatAdapter({ url: options.endpoint, headers: options.headers }) : createDemoAdapter()),
    [options.adapter, options.endpoint, options.headers],
  );
  const dark = useDark(options.theme ?? "light");
  return (
    <div className="ark-theme ark-root" data-theme={dark ? "dark" : "light"} style={accentVars(options, dark)}>
      <ChatWidget
        adapter={adapter}
        title={options.title}
        subtitle={options.subtitle}
        greeting={options.greeting}
        suggestions={options.suggestions}
        placeholder={options.placeholder}
        position={options.position}
        open={open}
        onOpenChange={setOpen}
        voice={{ input: options.voice ?? true, readAloud: options.readAloud ?? false, lang: options.lang }}
        draggable={options.draggable ?? true}
        persistKey={options.persistKey ?? "ark-chat"}
        disclaimer={options.disclaimer}
      />
    </div>
  );
}

function useDark(theme: "light" | "dark" | "auto") {
  const [sys, setSys] = React.useState(() => typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches);
  React.useEffect(() => {
    if (theme !== "auto" || typeof matchMedia === "undefined") return;
    const m = matchMedia("(prefers-color-scheme: dark)");
    const on = () => setSys(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [theme]);
  return theme === "dark" || (theme === "auto" && sys);
}

/** The accent replaces ink only where the widget uses it as a fill, so text stays readable. */
function accentVars(o: MountOptions, dark: boolean): React.CSSProperties | undefined {
  if (!o.accent) return undefined;
  return { ["--ark-chat-accent" as string]: o.accent, ["--ark-chat-accent-text" as string]: o.accentText ?? (dark ? "#000" : "#fff") };
}

const ACCENT_CSS = `
.ark-chat__launcher, .ark-chat__avatar, .ark-chat__send:not(:disabled), .ark-chat__row--user .ark-chat__bubble {
  background: var(--ark-chat-accent, var(--ark-ink)); color: var(--ark-chat-accent-text, var(--ark-paper));
}
:host { all: initial; }
`;

export function mount(options: MountOptions = {}): ChatHandle {
  if (options.loadFont !== false && !document.querySelector(`link[href="${FONT_HREF}"]`)) {
    // Fonts must be declared in the page, not inside the shadow root, to load in every browser.
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONT_HREF;
    document.head.appendChild(link);
  }
  const host = options.target ?? document.body.appendChild(document.createElement("div"));
  host.setAttribute("data-ark-chat", "");
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  // tokens are declared on :root in the stylesheet; inside a shadow root they apply via .ark-theme
  style.textContent = css + ACCENT_CSS;
  shadow.appendChild(style);
  const container = document.createElement("div");
  shadow.appendChild(container);
  const root: Root = createRoot(container);
  let setOpen: ((o: boolean | ((p: boolean) => boolean)) => void) | null = null;
  const pending: (boolean | ((p: boolean) => boolean))[] = [];
  root.render(
    <Embedded
      options={options}
      api={(fn) => {
        setOpen = fn;
        pending.splice(0).forEach(fn);
      }}
    />,
  );
  const call = (v: boolean | ((p: boolean) => boolean)) => (setOpen ? setOpen(v) : pending.push(v));
  return {
    open: () => call(true),
    close: () => call(false),
    toggle: () => call((p) => !p),
    destroy: () => {
      root.unmount();
      if (options.target) shadow.replaceChildren();
      else host.remove();
    },
  };
}

/* ---------- auto-mount from the <script> tag ---------- */
function fromScript(el: HTMLScriptElement): MountOptions {
  const d = el.dataset;
  const bool = (v: string | undefined, fallback: boolean) => (v === undefined ? fallback : v !== "false");
  return {
    endpoint: d.endpoint,
    title: d.title,
    subtitle: d.subtitle,
    greeting: d.greeting,
    suggestions: d.suggestions ? d.suggestions.split("|").map((s) => s.trim()).filter(Boolean) : undefined,
    placeholder: d.placeholder,
    position: d.position === "left" ? "left" : undefined,
    theme: (d.theme as MountOptions["theme"]) || undefined,
    accent: d.accent,
    accentText: d.accentText,
    voice: bool(d.voice, true),
    readAloud: bool(d.readAloud, false),
    lang: d.lang,
    draggable: bool(d.draggable, true),
    open: bool(d.open, false),
    disclaimer: d.disclaimer,
    persistKey: d.persistKey,
    loadFont: bool(d.font, true),
  };
}

const script = typeof document !== "undefined" ? (document.currentScript as HTMLScriptElement | null) : null;
let auto: ChatHandle | undefined;
if (script && !("manual" in script.dataset)) {
  const go = () => (auto = mount(fromScript(script)));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go, { once: true });
  else go();
}
/** The auto-mounted widget, if the script tag mounted one. */
export const instance = () => auto;
