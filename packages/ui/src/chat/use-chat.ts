import * as React from "react";
import { usePersistentState } from "@kalidask/ark-headless";

export type ChatRole = "user" | "assistant";
export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** streaming: still arriving. error: the reply failed. */
  status?: "streaming" | "done" | "error";
  createdAt: number;
}

/**
 * Where replies come from. Return the whole reply, a promise of it, or an
 * async iterable of text chunks to stream it in. Honour `signal` so Stop works.
 */
export type ChatAdapter = (messages: ChatMessage[], options: { signal: AbortSignal }) => string | Promise<string> | AsyncIterable<string>;

export type ChatStatus = "idle" | "thinking" | "streaming" | "error";

export interface UseChatOptions {
  adapter: ChatAdapter;
  /** Shown before anything is sent (a greeting). Not sent to the adapter. */
  greeting?: string;
  /** Keep the conversation in sessionStorage under this key. */
  persistKey?: string;
  onError?: (error: unknown) => void;
}

let n = 0;
const uid = () => `m${Date.now().toString(36)}${(n++).toString(36)}`;
const isIterable = (v: unknown): v is AsyncIterable<string> => !!v && typeof (v as AsyncIterable<string>)[Symbol.asyncIterator] === "function";

/** Conversation state: send, stream, stop, retry, clear. */
export function useChat({ adapter, greeting, persistKey, onError }: UseChatOptions) {
  const [messages, setMessages] = usePersistentState<ChatMessage[]>(persistKey ?? "", [], () =>
    persistKey && typeof window !== "undefined" ? window.sessionStorage : undefined,
  );
  const [status, setStatus] = React.useState<ChatStatus>("idle");
  const [error, setError] = React.useState<unknown>(null);
  const abortRef = React.useRef<AbortController | null>(null);
  const messagesRef = React.useRef(messages);
  messagesRef.current = messages;

  const run = React.useCallback(
    async (history: ChatMessage[]) => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const replyId = uid();
      setError(null);
      setStatus("thinking");
      const patch = (fn: (m: ChatMessage) => ChatMessage) => setMessages((all) => all.map((m) => (m.id === replyId ? fn(m) : m)));
      try {
        const result = adapter(history, { signal: ctrl.signal });
        if (isIterable(result)) {
          let started = false;
          for await (const chunk of result) {
            if (ctrl.signal.aborted) break;
            if (!started) {
              started = true;
              setStatus("streaming");
              setMessages((all) => [...all, { id: replyId, role: "assistant", content: chunk, status: "streaming", createdAt: Date.now() }]);
            } else patch((m) => ({ ...m, content: m.content + chunk }));
          }
          if (started) patch((m) => ({ ...m, status: "done" }));
        } else {
          const text = await result;
          if (!ctrl.signal.aborted) setMessages((all) => [...all, { id: replyId, role: "assistant", content: text, status: "done", createdAt: Date.now() }]);
        }
        setStatus("idle");
      } catch (e) {
        if (ctrl.signal.aborted) {
          patch((m) => ({ ...m, status: "done" }));
          setStatus("idle");
          return;
        }
        setError(e);
        setStatus("error");
        onError?.(e);
      } finally {
        if (abortRef.current === ctrl) abortRef.current = null;
      }
    },
    [adapter, setMessages, onError],
  );

  const send = React.useCallback(
    (text: string) => {
      const content = text.trim();
      if (!content) return;
      const msg: ChatMessage = { id: uid(), role: "user", content, status: "done", createdAt: Date.now() };
      const history = [...messagesRef.current, msg];
      setMessages(history);
      void run(history);
    },
    [run, setMessages],
  );

  const stop = React.useCallback(() => abortRef.current?.abort(), []);
  const retry = React.useCallback(() => {
    const history = messagesRef.current.filter((m) => m.status !== "error");
    void run(history);
  }, [run]);
  const clear = React.useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setStatus("idle");
    setError(null);
  }, [setMessages]);

  React.useEffect(() => () => abortRef.current?.abort(), []);

  const shown = React.useMemo<ChatMessage[]>(
    () => (greeting ? [{ id: "greeting", role: "assistant", content: greeting, status: "done", createdAt: 0 }, ...messages] : messages),
    [greeting, messages],
  );

  return { messages: shown, history: messages, status, error, busy: status === "thinking" || status === "streaming", send, stop, retry, clear };
}
export type ChatState = ReturnType<typeof useChat>;

/* ---------- adapters ---------- */

export interface HttpChatAdapterOptions {
  /** Your endpoint. It receives POST { messages: [{ role, content }] }. */
  url: string;
  headers?: Record<string, string>;
  /** Change the request body. */
  body?: (messages: { role: ChatRole; content: string }[]) => unknown;
  credentials?: RequestCredentials;
}

/**
 * Talks to your own server, which holds any API keys. The reply may be:
 * JSON ({ reply } / { content } / { message } / { text }), a plain-text stream,
 * or server-sent events whose `data:` lines are text or JSON with a text field.
 */
export function httpChatAdapter({ url, headers, body, credentials }: HttpChatAdapterOptions): ChatAdapter {
  return (messages, { signal }) => {
    const payload = messages.map(({ role, content }) => ({ role, content }));
    async function* stream(): AsyncIterable<string> {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "text/event-stream, text/plain, application/json", ...headers },
        body: JSON.stringify(body ? body(payload) : { messages: payload }),
        credentials,
        signal,
      });
      if (!res.ok) throw new Error(`The assistant is unavailable (HTTP ${res.status}).`);
      const type = res.headers.get("content-type") ?? "";
      if (type.includes("application/json")) {
        yield pickText(await res.json());
        return;
      }
      if (!res.body) {
        yield await res.text();
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      const sse = type.includes("text/event-stream");
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        if (!sse) {
          yield text;
          continue;
        }
        buffer += text;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (!data || data === "[DONE]") continue;
          try {
            const t = pickText(JSON.parse(data));
            if (t) yield t;
          } catch {
            yield data;
          }
        }
      }
    }
    return stream();
  };
}

function pickText(v: any): string {
  if (typeof v === "string") return v;
  return v?.reply ?? v?.content ?? v?.message ?? v?.text ?? v?.delta?.text ?? v?.delta ?? "";
}
