import * as React from "react";
import { createRoot } from "react-dom/client";
import {
  Portal,
  Presence,
  FocusScope,
  DismissableLayer,
  RovingFocusGroup,
  RovingFocusItem,
  Primitive,
  VisuallyHidden,
  useControllableState,
} from "@kalidask/ark-headless";
import "../../../packages/tokens/tokens.css";
import "../../../packages/ui/legacy/ark-ui.css";
import "./playground.css";

/* ---------- event log: makes the invisible behaviour visible ---------- */
const LogCtx = React.createContext<(msg: string) => void>(() => {});
const useLog = () => React.useContext(LogCtx);

/* ---------- 1. Modal panel: Presence + Portal + DismissableLayer + FocusScope ---------- */
function ModalDemo() {
  const log = useLog();
  const [open, setOpen] = React.useState(false);
  const [lockOutside, setLockOutside] = React.useState(false);
  const titleId = React.useId();
  return (
    <Demo title="Modal panel" parts="Presence · Portal · DismissableLayer (modal) · FocusScope (trapped)">
      <div className="row">
        <button className="ui-btn ui-btn--default" onClick={() => setOpen(true)}>Open modal</button>
        <label className="ui-label"><input type="checkbox" checked={lockOutside} onChange={(e) => setLockOutside(e.target.checked)} /> Ignore outside clicks (preventDefault)</label>
      </div>
      <Portal>
        <Presence present={open}>
          <div className="pg-overlay" data-state={open ? "open" : "closed"} />
        </Presence>
        <Presence present={open}>
          <DismissableLayer
            asChild
            disableOutsidePointerEvents
            onEscapeKeyDown={() => log("modal: Escape → dismiss")}
            onPointerDownOutside={(e) => {
              if (lockOutside) {
                e.preventDefault();
                log("modal: outside click ignored (preventDefault)");
              } else log("modal: outside click → dismiss");
            }}
            onDismiss={() => setOpen(false)}
          >
            <FocusScope trapped role="dialog" aria-modal="true" aria-labelledby={titleId} className="pg-modal ui-card" data-state={open ? "open" : "closed"}>
              <div className="ui-card-header">
                <h2 id={titleId} className="ui-card-title">Edit profile</h2>
                <p className="ui-card-description">Tab is trapped in here. Escape or the backdrop closes it. Focus returns to the button.</p>
              </div>
              <div className="ui-card-content stack">
                <label className="ui-label" htmlFor="pg-name">Name</label>
                <input id="pg-name" className="ui-input" defaultValue="Pedro Duarte" data-autofocus />
                <label className="ui-label" htmlFor="pg-user">Username</label>
                <input id="pg-user" className="ui-input" defaultValue="@peduarte" />
              </div>
              <div className="ui-card-footer end">
                <button className="ui-btn ui-btn--outline" onClick={() => setOpen(false)}>Cancel</button>
                <button className="ui-btn ui-btn--default" onClick={() => { log("modal: saved"); setOpen(false); }}>Save changes</button>
              </div>
            </FocusScope>
          </DismissableLayer>
        </Presence>
      </Portal>
    </Demo>
  );
}

/* ---------- 2. Nested popovers: only the top layer reacts ---------- */
function Popover(props: { label: string; children: React.ReactNode; name: string; open?: boolean; onOpenChange?: (o: boolean) => void }) {
  const log = useLog();
  const [open, setOpen] = useControllableState({ prop: props.open, defaultProp: false, onChange: props.onOpenChange });
  const anchor = React.useRef<HTMLButtonElement>(null);
  const [pos, setPos] = React.useState({ top: 0, left: 0 });
  React.useLayoutEffect(() => {
    if (!open || !anchor.current) return;
    const r = anchor.current.getBoundingClientRect();
    setPos({ top: r.bottom + window.scrollY + 6, left: r.left + window.scrollX });
  }, [open]);
  return (
    <>
      <button ref={anchor} className="ui-btn ui-btn--outline" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(!open)}>
        {props.label}
      </button>
      <Portal>
        <Presence present={open}>
          <DismissableLayer
            asChild
            onEscapeKeyDown={() => log(`${props.name}: Escape → dismiss`)}
            onPointerDownOutside={(e) => {
              // A click on our own trigger toggles instead of dismiss-then-reopen.
              if (anchor.current?.contains(e.detail.originalEvent.target as Node)) e.preventDefault();
              else log(`${props.name}: outside click → dismiss`);
            }}
            onFocusOutside={(e) => e.preventDefault()}
            onDismiss={() => setOpen(false)}
          >
            <FocusScope className="pg-popover" data-state={open ? "open" : "closed"} style={{ top: pos.top, left: pos.left }} role="dialog" aria-label={props.name}>
              {props.children}
            </FocusScope>
          </DismissableLayer>
        </Presence>
      </Portal>
    </>
  );
}

function NestedDemo() {
  return (
    <Demo title="Nested popovers" parts="DismissableLayer stack · Portal · Presence">
      <p className="hint">Open both, then press Escape: only the inner one closes. Clicking inside the inner one doesn't close the outer one, even though it's portaled elsewhere in the DOM.</p>
      <Popover label="Filters" name="outer popover">
        <div className="stack">
          <strong>Filters</strong>
          <label className="ui-label"><input type="checkbox" defaultChecked /> Only active</label>
          <Popover label="More options…" name="inner popover">
            <div className="stack">
              <strong>More options</strong>
              <label className="ui-label"><input type="checkbox" /> Include archived</label>
              <label className="ui-label"><input type="checkbox" /> Show drafts</label>
            </div>
          </Popover>
        </div>
      </Popover>
    </Demo>
  );
}

/* ---------- 3. Roving focus toolbar ---------- */
function ToolbarDemo() {
  const [pressed, setPressed] = React.useState<Record<string, boolean>>({ bold: true });
  const [dir, setDir] = React.useState<"ltr" | "rtl">("ltr");
  const tools = [
    { id: "bold", label: "B", name: "Bold" },
    { id: "italic", label: "I", name: "Italic" },
    { id: "underline", label: "U", name: "Underline" },
    { id: "strike", label: "S", name: "Strikethrough", disabled: true },
    { id: "code", label: "</>", name: "Code" },
  ];
  return (
    <Demo title="Toolbar" parts="RovingFocusGroup · RovingFocusItem (asChild) · VisuallyHidden">
      <p className="hint">Tab in once, then use ← → Home End. Disabled “S” is skipped. Tab out and back: focus returns to the last item.</p>
      <div className="row">
        <RovingFocusGroup role="toolbar" aria-label="Text formatting" orientation="horizontal" dir={dir} className="pg-toolbar">
          {tools.map((t) => (
            <RovingFocusItem key={t.id} asChild focusable={!t.disabled} active={t.id === "bold"}>
              <button
                className="ui-toggle ui-toggle--outline"
                aria-pressed={!!pressed[t.id]}
                data-state={pressed[t.id] ? "on" : "off"}
                disabled={t.disabled}
                onClick={() => setPressed((p) => ({ ...p, [t.id]: !p[t.id] }))}
              >
                <span aria-hidden>{t.label}</span>
                <VisuallyHidden>{t.name}</VisuallyHidden>
              </button>
            </RovingFocusItem>
          ))}
        </RovingFocusGroup>
        <button className="ui-btn ui-btn--ghost ui-btn--size-sm" onClick={() => setDir(dir === "ltr" ? "rtl" : "ltr")}>dir: {dir}</button>
      </div>
    </Demo>
  );
}

/* ---------- 4. asChild ---------- */
function AsChildDemo() {
  const log = useLog();
  return (
    <Demo title="asChild" parts="Slot · Primitive">
      <p className="hint">Same behaviour and props, your element. The handler merges with the link's own; the link's className and href win.</p>
      <div className="row">
        <Primitive.button asChild onClick={() => log("asChild: component handler ran after the link's")}>
          <a className="ui-btn ui-btn--secondary" href="#docs" onClick={() => log("asChild: link's own onClick ran first")}>
            I'm an &lt;a&gt; with button behaviour
          </a>
        </Primitive.button>
      </div>
    </Demo>
  );
}

/* ---------- shell ---------- */
function Demo(props: { title: string; parts: string; children: React.ReactNode }) {
  return (
    <section className="ui-card pg-demo">
      <div className="ui-card-header">
        <h2 className="ui-card-title">{props.title}</h2>
        <p className="ui-card-description">{props.parts}</p>
      </div>
      <div className="ui-card-content">{props.children}</div>
    </section>
  );
}

function App() {
  const [entries, setEntries] = React.useState<string[]>([]);
  const log = React.useCallback((msg: string) => setEntries((e) => [`${new Date().toLocaleTimeString()}  ${msg}`, ...e].slice(0, 8)), []);
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  React.useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return (
    <LogCtx.Provider value={log}>
      <main className="pg">
        <header className="pg-head">
          <div>
            <h1>Headless playground</h1>
            <p className="lead">ark-design-ui phase 1 primitives: behaviour from <code>@kalidask/ark-headless</code>, looks from the tokens.</p>
          </div>
          <button className="ui-btn ui-btn--outline ui-btn--size-sm" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>Theme: {theme}</button>
        </header>
        <div className="pg-grid">
          <ModalDemo />
          <NestedDemo />
          <ToolbarDemo />
          <AsChildDemo />
        </div>
        <section className="pg-log" aria-live="polite">
          <h2>Event log</h2>
          {entries.length ? entries.map((e, i) => <div key={i}>{e}</div>) : <div className="hint">Interact with the demos…</div>}
        </section>
      </main>
    </LogCtx.Provider>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
