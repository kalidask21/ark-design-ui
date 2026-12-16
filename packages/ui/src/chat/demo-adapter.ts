import type { ChatAdapter } from "./use-chat";

export interface DemoAdapterOptions {
  /** Keyword → answer. Checked in order; the first match wins. */
  answers?: { match: RegExp; reply: string }[];
  fallback?: string;
  /** ms per word while streaming. Default 35. */
  speed?: number;
}

const DEFAULT_ANSWERS = [
  { match: /\b(hi|hello|hey)\b/i, reply: "Hi! I can help with sizing, orders, shipping and returns. What do you need?" },
  { match: /size|fit|small|large|between/i, reply: "Most of our leggings and tops fit true to size. If you're between sizes, go up one for a relaxed fit or down for compression. Each product page has a size guide with measurements." },
  { match: /ship|deliver|arrive/i, reply: "Standard shipping is free on orders over $75 and takes 3–5 business days. Express arrives in 1–2 business days for $15." },
  { match: /return|exchange|refund/i, reply: "You can return unworn items within 30 days for free. Start a return from Orders in your account, and refunds land 5–7 days after we receive the parcel." },
  { match: /order|track|where/i, reply: "To track an order, open Orders in your account or use the link in your shipping email. Share your order number here and I'll check it." },
  { match: /store|shop near|location/i, reply: "Use Find a store at the bottom of any page to see stores near you, with opening hours and which sizes they have in stock." },
  { match: /human|person|agent|someone/i, reply: "I'll connect you with the team. Live chat is open 8am–8pm ET, or email help@example.com and we'll reply within a day." },
];

/** Canned replies streamed word by word: a working widget with no backend, for demos and tests. */
export function createDemoAdapter({ answers = DEFAULT_ANSWERS, fallback = "I can help with sizing, orders, shipping and returns. Could you tell me a bit more about what you need?", speed = 35 }: DemoAdapterOptions = {}): ChatAdapter {
  return (messages, { signal }) => {
    const last = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
    const reply = answers.find((a) => a.match.test(last))?.reply ?? fallback;
    async function* stream() {
      await wait(450, signal);
      for (const word of reply.split(/(?<= )/)) {
        if (signal.aborted) return;
        yield word;
        await wait(speed, signal);
      }
    }
    return stream();
  };
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    if (ms <= 0) return resolve();
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => (clearTimeout(t), resolve()), { once: true });
  });
