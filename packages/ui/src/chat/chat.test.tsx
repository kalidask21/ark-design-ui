import * as React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, act, renderHook, waitFor, fireEvent, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { ChatWidget, useChat, httpChatAdapter, createDemoAdapter, type ChatAdapter } from "./index";

afterEach(() => {
  delete (window as any).SpeechRecognition;
  delete (window as any).webkitSpeechRecognition;
  vi.unstubAllGlobals();
  sessionStorage.clear();
  localStorage.clear();
});

async function* chunks(...parts: string[]) {
  for (const p of parts) {
    await Promise.resolve();
    yield p;
  }
}

describe("useChat", () => {
  it("streams replies and passes the history to the adapter", async () => {
    const adapter = vi.fn<ChatAdapter>(() => chunks("Size ", "up."));
    const { result } = renderHook(() => useChat({ adapter, greeting: "Hi" }));
    expect(result.current.messages.map((m) => m.content)).toEqual(["Hi"]);
    act(() => result.current.send("  Between sizes?  "));
    expect(result.current.status).toBe("thinking");
    await waitFor(() => expect(result.current.status).toBe("idle"));
    expect(result.current.messages.map((m) => [m.role, m.content])).toEqual([
      ["assistant", "Hi"],
      ["user", "Between sizes?"],
      ["assistant", "Size up."],
    ]);
    // The greeting is display-only: it isn't sent.
    expect(adapter.mock.calls[0]![0].map((m) => m.content)).toEqual(["Between sizes?"]);
  });

  it("reports errors and retries", async () => {
    let fail = true;
    const adapter: ChatAdapter = async () => {
      if (fail) throw new Error("Offline");
      return "Back online";
    };
    const { result } = renderHook(() => useChat({ adapter }));
    act(() => result.current.send("Hello"));
    await waitFor(() => expect(result.current.status).toBe("error"));
    expect((result.current.error as Error).message).toBe("Offline");
    fail = false;
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.messages[result.current.messages.length - 1]?.content).toBe("Back online"));
  });

  it("stop() ends a stream where it is", async () => {
    const adapter: ChatAdapter = (_m, { signal }) =>
      (async function* () {
        yield "One ";
        await new Promise((r) => signal.addEventListener("abort", r));
        yield "never";
      })();
    const { result } = renderHook(() => useChat({ adapter }));
    act(() => result.current.send("Go"));
    await waitFor(() => expect(result.current.status).toBe("streaming"));
    act(() => result.current.stop());
    await waitFor(() => expect(result.current.status).toBe("idle"));
    expect(result.current.messages[result.current.messages.length - 1]).toMatchObject({ content: "One ", status: "done" });
  });

  it("ignores empty messages and persists to sessionStorage", async () => {
    const { result, unmount } = renderHook(() => useChat({ adapter: () => "ok", persistKey: "t" }));
    act(() => result.current.send("   "));
    expect(result.current.messages).toHaveLength(0);
    act(() => result.current.send("Hi"));
    await waitFor(() => expect(result.current.messages).toHaveLength(2));
    unmount();
    const again = renderHook(() => useChat({ adapter: () => "ok", persistKey: "t" }));
    expect(again.result.current.messages.map((m) => m.content)).toEqual(["Hi", "ok"]);
  });
});

describe("httpChatAdapter", () => {
  const collect = async (it: any) => {
    let out = "";
    for await (const c of it) out += c;
    return out;
  };
  const msgs = [{ id: "1", role: "user" as const, content: "Hi", createdAt: 0 }];

  it("reads JSON replies and posts the conversation", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ reply: "Hello there" }), { headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    const out = await collect(httpChatAdapter({ url: "/api/chat" })(msgs, { signal: new AbortController().signal }));
    expect(out).toBe("Hello there");
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({ messages: [{ role: "user", content: "Hi" }] });
  });

  it("streams server-sent events", async () => {
    const body = 'data: {"text":"Free "}\n\ndata: {"delta":{"text":"returns"}}\n\ndata: [DONE]\n\n';
    vi.stubGlobal("fetch", vi.fn(async () => new Response(body, { headers: { "content-type": "text/event-stream" } })));
    expect(await collect(httpChatAdapter({ url: "/x" })(msgs, { signal: new AbortController().signal }))).toBe("Free returns");
  });

  it("turns HTTP errors into a readable message", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 503 })));
    await expect(collect(httpChatAdapter({ url: "/x" })(msgs, { signal: new AbortController().signal }))).rejects.toThrow("The assistant is unavailable (HTTP 503).");
  });
});

/* A fake Web Speech API recogniser the tests can drive. */
class FakeRecognition {
  static last: FakeRecognition | null = null;
  lang = "";
  continuous = false;
  interimResults = false;
  onresult: ((e: any) => void) | null = null;
  onerror: ((e: any) => void) | null = null;
  onend: (() => void) | null = null;
  constructor() {
    FakeRecognition.last = this;
  }
  start() {}
  stop() {
    this.onend?.();
  }
  abort() {}
  say(text: string, isFinal: boolean) {
    const res = Object.assign([{ transcript: text }], { isFinal });
    this.onresult?.({ resultIndex: 0, results: [res] });
  }
}

describe("ChatWidget", () => {
  const adapter = createDemoAdapter({ speed: 0 });

  it("opens from the launcher, sends with Enter, shows the reply, closes with Escape", async () => {
    const user = userEvent.setup();
    const { container } = render(<ChatWidget adapter={adapter} title="Help" suggestions={["How do returns work?"]} draggable={false} />);
    const launcher = screen.getByRole("button", { name: "Chat with us" });
    await user.click(launcher);
    const dialog = screen.getByRole("dialog", { name: "Help" });
    expect(launcher).toHaveAttribute("aria-expanded", "true");
    const input = within(dialog).getByRole("textbox", { name: "Message" });
    await waitFor(() => expect(input).toHaveFocus());
    expect(within(dialog).getByRole("log")).toHaveTextContent("Hi! How can I help today?");
    await user.type(input, "When will it arrive?{Enter}");
    expect(input).toHaveValue("");
    expect(within(dialog).getByText("When will it arrive?")).toBeInTheDocument();
    expect(within(dialog).getByRole("status")).toHaveTextContent("Assistant is typing");
    await waitFor(() => expect(within(dialog).getByRole("log")).toHaveTextContent(/free on orders over \$75/));
    // Suggestions disappear once the conversation starts.
    expect(within(dialog).queryByRole("group", { name: "Suggested questions" })).not.toBeInTheDocument();
    await expectClean(container);
    await user.keyboard("{Escape}");
    expect(dialog).not.toBeVisible();
    expect(launcher).toHaveFocus();
  });

  it("Shift+Enter adds a line instead of sending; suggestions send", async () => {
    const user = userEvent.setup();
    render(<ChatWidget adapter={adapter} defaultOpen suggestions={["Which size should I get?"]} />);
    const input = screen.getByRole("textbox", { name: "Message" });
    await user.type(input, "line one{Shift>}{Enter}{/Shift}line two");
    expect(input).toHaveValue("line one\nline two");
    await user.clear(input);
    await user.click(screen.getByRole("button", { name: "Which size should I get?" }));
    await waitFor(() => expect(screen.getByRole("log")).toHaveTextContent(/true to size/));
  });

  it("sends a follow-up typed while a reply is still streaming", async () => {
    const user = userEvent.setup();
    const slowDemo = createDemoAdapter({ speed: 30 });
    render(<ChatWidget adapter={slowDemo} defaultOpen />);
    const input = screen.getByRole("textbox", { name: "Message" });
    await user.type(input, "How do returns work?{Enter}");
    await waitFor(() => expect(screen.getByRole("log")).toHaveTextContent(/You can return/));
    expect(screen.getByRole("button", { name: "Stop reply" })).toBeInTheDocument();
    await user.type(input, "Can I speak to a person?");
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
    await user.keyboard("{Enter}");
    expect(input).toHaveValue("");
    await waitFor(() => expect(screen.getByRole("log")).toHaveTextContent(/connect you with the team/), { timeout: 4000 });
  });

  it("counts replies that arrive while closed", async () => {
    // The reply is released by the test after the panel closes, so timing can't make it land while open.
    let release!: (text: string) => void;
    const held: ChatAdapter = () => new Promise<string>((r) => (release = r));
    const user = userEvent.setup();
    render(<ChatWidget adapter={held} defaultOpen />);
    await user.type(screen.getByRole("textbox", { name: "Message" }), "Hi{Enter}");
    await user.click(screen.getByRole("button", { name: "Close chat" }));
    act(() => release("Done"));
    await waitFor(() => expect(screen.getByRole("button", { name: "Chat with us, 1 new message" })).toBeInTheDocument());
  });

  it("hides the mic where speech recognition isn't available", () => {
    render(<ChatWidget adapter={adapter} defaultOpen />);
    expect(screen.queryByRole("button", { name: "Speak your message" })).not.toBeInTheDocument();
  });

  it("voice: shows the live transcript and sends when speech ends", async () => {
    (window as any).webkitSpeechRecognition = FakeRecognition;
    const user = userEvent.setup();
    render(<ChatWidget adapter={adapter} defaultOpen voice={{ lang: "en-GB" }} />);
    const mic = screen.getByRole("button", { name: "Speak your message" });
    await user.click(mic);
    expect(screen.getByRole("button", { name: "Stop voice input" })).toHaveAttribute("aria-pressed", "true");
    expect(FakeRecognition.last!.lang).toBe("en-GB");
    act(() => FakeRecognition.last!.say("how do returns", false));
    expect(screen.getByRole("textbox", { name: "Message" })).toHaveValue("how do returns");
    act(() => FakeRecognition.last!.say("how do returns work", true));
    act(() => FakeRecognition.last!.stop());
    expect(screen.getByText("how do returns work")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("log")).toHaveTextContent(/within 30 days/));
  });

  it("voice: explains a blocked microphone", async () => {
    (window as any).SpeechRecognition = FakeRecognition;
    const user = userEvent.setup();
    render(<ChatWidget adapter={adapter} defaultOpen />);
    await user.click(screen.getByRole("button", { name: "Speak your message" }));
    act(() => {
      FakeRecognition.last!.onerror?.({ error: "not-allowed" });
      FakeRecognition.last!.onend?.();
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Microphone access is blocked");
  });

  it("drags the launcher to the other side; a drag doesn't open the panel", () => {
    render(<ChatWidget adapter={adapter} />);
    const launcher = screen.getByRole("button", { name: "Chat with us" });
    expect(launcher.style.right).toBe("20px");
    fireEvent.pointerDown(launcher, { pointerId: 1, button: 0, clientX: 1000, clientY: 700 });
    fireEvent.pointerMove(launcher, { pointerId: 1, clientX: 600, clientY: 500 });
    fireEvent.pointerMove(launcher, { pointerId: 1, clientX: 40, clientY: 300 });
    expect(launcher).toHaveAttribute("data-dragging");
    fireEvent.pointerUp(launcher, { pointerId: 1, clientX: 40, clientY: 300 });
    fireEvent.click(launcher);
    expect(launcher).toHaveAttribute("aria-expanded", "false");
    expect(launcher.style.left).toBe("20px");
  });

  it("moves with Alt+arrow keys", async () => {
    const user = userEvent.setup();
    render(<ChatWidget adapter={adapter} />);
    const launcher = screen.getByRole("button", { name: "Chat with us" });
    launcher.focus();
    await user.keyboard("{Alt>}{ArrowLeft}{/Alt}");
    expect(launcher.style.left).toBe("20px");
  });

  it("renders links in replies safely, never as HTML", async () => {
    const user = userEvent.setup();
    render(<ChatWidget adapter={() => 'See https://example.com/returns <img src=x onerror="alert(1)">'} defaultOpen />);
    await user.type(screen.getByRole("textbox", { name: "Message" }), "returns{Enter}");
    await waitFor(() => expect(screen.getByRole("link", { name: "https://example.com/returns" })).toHaveAttribute("rel", "noopener noreferrer"));
    expect(document.querySelector(".ark-chat img")).toBeNull();
  });
});

async function expectClean(container: HTMLElement) {
  const r = await axe.run(container, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(", ")}`)).toEqual([]);
}
