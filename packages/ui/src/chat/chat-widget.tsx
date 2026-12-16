import * as React from "react";
import { usePersistentState, useMediaQuery } from "@kalidask/ark-headless";
import { cx } from "../cx";
import { useChat, type ChatAdapter, type ChatMessage } from "./use-chat";
import { useSpeechRecognition, useSpeechSynthesis } from "./use-speech";

export interface ChatWidgetProps {
  adapter: ChatAdapter;
  title?: string;
  /** Under the title: "Typically replies in a minute". */
  subtitle?: string;
  /** First assistant message. */
  greeting?: string;
  /** Quick replies shown until the first message is sent. */
  suggestions?: string[];
  placeholder?: string;
  /** Starting side. Default "right". */
  position?: "left" | "right";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Voice: speech-to-text input and optional read-aloud of replies. */
  voice?: { input?: boolean; readAloud?: boolean; autoSend?: boolean; lang?: string };
  /** Let people drag the button to the other side or up and down. Default true. */
  draggable?: boolean;
  /** Remember the conversation (sessionStorage) and button position (localStorage) under this key. */
  persistKey?: string;
  /** Label for the floating button. */
  launcherLabel?: string;
  /** Shown under the composer: "AI assistant. It can make mistakes." */
  disclaimer?: React.ReactNode;
  className?: string;
}

interface Spot {
  side: "left" | "right";
  /** distance from the bottom of the window, px */
  bottom: number;
}

const LAUNCHER = 60;
const EDGE = 20;

/**
 * A floating chat: a draggable button that opens a panel with streaming replies,
 * a typing indicator, quick replies, voice input and optional read-aloud.
 * Not modal: the page stays usable. Escape closes and returns focus to the button.
 */
export function ChatWidget(props: ChatWidgetProps) {
  const {
    adapter,
    title = "Chat with us",
    subtitle = "Ask about sizing, orders or returns",
    greeting = "Hi! How can I help today?",
    suggestions = [],
    placeholder = "Type a message",
    position = "right",
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    voice = {},
    draggable = true,
    persistKey,
    launcherLabel = "Chat with us",
    disclaimer,
    className,
  } = props;
  const voiceInput = voice.input ?? true;
  const autoSend = voice.autoSend ?? true;

  const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
  const open = openProp ?? ownOpen;
  const setOpen = (v: boolean) => {
    if (openProp === undefined) setOwnOpen(v);
    onOpenChange?.(v);
  };

  const chat = useChat({ adapter, greeting, persistKey: persistKey ? `${persistKey}:messages` : undefined });
  const [draft, setDraft] = React.useState("");
  const [readAloud, setReadAloud] = usePersistentState(persistKey ? `${persistKey}:read-aloud` : "", voice.readAloud ?? false, () =>
    persistKey && typeof window !== "undefined" ? window.localStorage : undefined,
  );
  const [spot, setSpot] = usePersistentState<Spot>(persistKey ? `${persistKey}:spot` : "", { side: position, bottom: EDGE }, () =>
    persistKey && typeof window !== "undefined" ? window.localStorage : undefined,
  );
  const [unread, setUnread] = React.useState(0);
  const phone = useMediaQuery("(max-width: 520px)");

  const tts = useSpeechSynthesis({ lang: voice.lang });
  const stt = useSpeechRecognition({
    lang: voice.lang,
    onFinal: (text) => {
      if (autoSend) {
        chat.send(text);
        setDraft("");
      } else setDraft(text);
    },
  });

  const ids = { panel: React.useId(), title: React.useId(), sub: React.useId() };
  const launcherRef = React.useRef<HTMLButtonElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const logRef = React.useRef<HTMLDivElement>(null);
  const wasOpen = React.useRef(open);

  // Focus: into the input on open, back to the button on close.
  React.useEffect(() => {
    if (open && !wasOpen.current) {
      setUnread(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && wasOpen.current) {
      stt.stop();
      tts.cancel();
      launcherRef.current?.focus();
    }
    wasOpen.current = open;
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the newest message in view.
  const last = chat.messages[chat.messages.length - 1];
  React.useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat.messages.length, last?.content, chat.status, open]);

  // A finished reply: count it if closed, read it if asked.
  const lastDone = last && last.role === "assistant" && last.status === "done" && last.id !== "greeting" ? last.id : null;
  const seen = React.useRef<string | null>(lastDone);
  React.useEffect(() => {
    if (!lastDone || seen.current === lastDone) return;
    seen.current = lastDone;
    if (!open) setUnread((u) => u + 1);
    else if (readAloud && last) tts.speak(last.content);
  }, [lastDone]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (text = draft) => {
    if (!text.trim()) return;
    // Sending mid-reply keeps what has streamed so far and moves on (useChat aborts the old stream).
    tts.cancel();
    chat.send(text);
    setDraft("");
  };

  /* ---------- dragging the launcher ---------- */
  const drag = React.useRef<{ x: number; y: number; moved: boolean; id: number } | null>(null);
  const [dragPos, setDragPos] = React.useState<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggable || e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
    // Capture now: a quick flick leaves the 60px button before the first move event.
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
    d.moved = true;
    setDragPos({ x: e.clientX - LAUNCHER / 2, y: e.clientY - LAUNCHER / 2 });
  };
  const onPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (d.moved) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const bottom = Math.min(Math.max(EDGE, h - e.clientY - LAUNCHER / 2), h - LAUNCHER - EDGE);
      setSpot({ side: e.clientX < w / 2 ? "left" : "right", bottom });
    }
    setDragPos(null);
    // Leave `moved` set until the click that follows a drag has been swallowed.
    setTimeout(() => (drag.current = null), 0);
  };
  const onLauncherKey = (e: React.KeyboardEvent) => {
    // Keyboard alternative to dragging: Alt+arrows move the button.
    if (!draggable || !e.altKey) return;
    const step = 40;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") setSpot({ ...spot, side: e.key === "ArrowLeft" ? "left" : "right" });
    else if (e.key === "ArrowUp") setSpot({ ...spot, bottom: Math.min(spot.bottom + step, window.innerHeight - LAUNCHER - EDGE) });
    else if (e.key === "ArrowDown") setSpot({ ...spot, bottom: Math.max(spot.bottom - step, EDGE) });
    else return;
    e.preventDefault();
  };

  const launcherStyle: React.CSSProperties = dragPos
    ? { left: dragPos.x, top: dragPos.y, right: "auto", bottom: "auto", transition: "none" }
    : { [spot.side]: EDGE, bottom: spot.bottom };
  const panelStyle = phone ? {} : placePanel(spot);

  const showSuggestions = suggestions.length > 0 && chat.history.length === 0;
  const listening = stt.listening;

  return (
    <div className={cx("ark-chat", className)} data-state={open ? "open" : "closed"} data-side={spot.side}>
      <section
        id={ids.panel}
        role="dialog"
        aria-modal="false"
        aria-labelledby={ids.title}
        aria-describedby={ids.sub}
        className="ark-chat__panel"
        data-state={open ? "open" : "closed"}
        data-phone={phone ? "" : undefined}
        hidden={!open}
        style={panelStyle}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            if (listening) stt.stop();
            else setOpen(false);
          }
        }}
      >
        <header className="ark-chat__head">
          <span className="ark-chat__avatar" aria-hidden>
            <ChatGlyph />
          </span>
          <div className="ark-chat__heading">
            <h2 id={ids.title} className="ark-chat__title">{title}</h2>
            <p id={ids.sub} className="ark-chat__subtitle">{subtitle}</p>
          </div>
          {tts.supported ? (
            <button
              type="button"
              className="ark-chat__icon"
              aria-pressed={readAloud}
              aria-label="Read replies aloud"
              title={readAloud ? "Reading replies aloud" : "Read replies aloud"}
              onClick={() => {
                if (readAloud) tts.cancel();
                setReadAloud(!readAloud);
              }}
            >
              <SpeakerGlyph on={readAloud} />
            </button>
          ) : null}
          <button type="button" className="ark-chat__icon" aria-label="Close chat" onClick={() => setOpen(false)}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </header>

        <div ref={logRef} className="ark-chat__log" role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation">
          {chat.messages.map((m) => (
            <Bubble key={m.id} message={m} />
          ))}
          {chat.status === "thinking" ? (
            <div className="ark-chat__row ark-chat__row--assistant">
              <div className="ark-chat__bubble ark-chat__typing" role="status">
                <span aria-hidden />
                <span aria-hidden />
                <span aria-hidden />
                <span className="ark-sr-only">Assistant is typing</span>
              </div>
            </div>
          ) : null}
          {chat.status === "error" ? (
            <div className="ark-chat__error" role="alert">
              <span>{chat.error instanceof Error ? chat.error.message : "The reply didn't come through."}</span>
              <button type="button" className="ark-link-btn" onClick={chat.retry}>Try again</button>
            </div>
          ) : null}
          {showSuggestions ? (
            <div className="ark-chat__suggestions" role="group" aria-label="Suggested questions">
              {suggestions.map((s) => (
                <button key={s} type="button" className="ark-chip" onClick={() => submit(s)}>{s}</button>
              ))}
            </div>
          ) : null}
        </div>

        <form
          className="ark-chat__composer"
          data-listening={listening ? "" : undefined}
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {stt.error ? <p className="ark-chat__voice-error" role="alert">{stt.error}</p> : null}
          <div className="ark-chat__field">
            <label className="ark-sr-only" htmlFor={`${ids.panel}-input`}>Message</label>
            <textarea
              ref={inputRef}
              id={`${ids.panel}-input`}
              className="ark-chat__input"
              rows={1}
              placeholder={listening ? "Listening…" : placeholder}
              value={listening ? stt.transcript : draft}
              readOnly={listening}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit();
                }
              }}
              onInput={(e) => {
                const t = e.currentTarget;
                t.style.height = "auto";
                t.style.height = `${Math.min(t.scrollHeight, 120)}px`;
              }}
            />
            {voiceInput && stt.supported ? (
              <button
                type="button"
                className="ark-chat__mic"
                aria-pressed={listening}
                aria-label={listening ? "Stop voice input" : "Speak your message"}
                onClick={() => {
                  stt.clearError();
                  tts.cancel();
                  stt.toggle();
                }}
              >
                <MicGlyph />
              </button>
            ) : null}
            {chat.busy && !draft.trim() ? (
              <button type="button" className="ark-chat__send" aria-label="Stop reply" onClick={chat.stop}>
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><rect width="14" height="14" rx="3" fill="currentColor" /></svg>
              </button>
            ) : (
              <button type="submit" className="ark-chat__send" aria-label="Send message" disabled={!draft.trim() || listening}>
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
              </button>
            )}
          </div>
          {listening ? <p className="ark-chat__hint" aria-live="polite">Listening. Tap the mic when you're done.</p> : disclaimer ? <p className="ark-chat__hint">{disclaimer}</p> : null}
        </form>
      </section>

      <button
        ref={launcherRef}
        type="button"
        className="ark-chat__launcher"
        aria-expanded={open}
        aria-controls={ids.panel}
        aria-label={unread ? `${launcherLabel}, ${unread} new message${unread === 1 ? "" : "s"}` : launcherLabel}
        aria-keyshortcuts={draggable ? "Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown" : undefined}
        title={draggable ? `${launcherLabel} (drag to move)` : launcherLabel}
        data-dragging={dragPos ? "" : undefined}
        style={launcherStyle}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          drag.current = null;
          setDragPos(null);
        }}
        onKeyDown={onLauncherKey}
        onClick={() => {
          if (drag.current?.moved) return;
          setOpen(!open);
        }}
      >
        {open ? (
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 9 6 6 6-6" /></svg>
        ) : (
          <ChatGlyph />
        )}
        {unread && !open ? <span className="ark-chat__badge" aria-hidden>{unread}</span> : null}
      </button>
    </div>
  );
}

/** Above the button when it fits; otherwise beside it, kept inside the window. */
function placePanel(spot: Spot): React.CSSProperties {
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const panelH = Math.min(600, vh - 120); // matches the CSS height
  const above = spot.bottom + LAUNCHER + 12;
  if (above + panelH <= vh - EDGE) return { [spot.side]: EDGE, bottom: above };
  return { [spot.side]: EDGE + LAUNCHER + 12, bottom: Math.max(EDGE, Math.min(spot.bottom, vh - panelH - EDGE)) };
}

/* Plain text with line breaks and safe links; never HTML from the reply. */
function Bubble({ message }: { message: ChatMessage }) {
  const parts = message.content.split(/(https?:\/\/[^\s)]+)/g);
  return (
    <div className={cx("ark-chat__row", `ark-chat__row--${message.role}`)} data-status={message.status}>
      <span className="ark-sr-only">{message.role === "user" ? "You said:" : "Assistant:"}</span>
      <div className="ark-chat__bubble">
        {parts.map((p, i) =>
          /^https?:\/\//.test(p) ? (
            <a key={i} href={p} target="_blank" rel="noopener noreferrer">{p}</a>
          ) : (
            <React.Fragment key={i}>{p}</React.Fragment>
          ),
        )}
        {message.status === "streaming" ? <span className="ark-chat__caret" aria-hidden /> : null}
      </div>
    </div>
  );
}

const ChatGlyph = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <path d="M4 12c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5-3.6 7.5-8 7.5c-1.2 0-2.3-.2-3.3-.6L4.5 20l1.2-3.6C4.6 15.1 4 13.6 4 12Z" />
    <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);
const MicGlyph = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
  </svg>
);
const SpeakerGlyph = ({ on }: { on: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    {on ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="m16 9.5 5 5M21 9.5l-5 5" />}
  </svg>
);
