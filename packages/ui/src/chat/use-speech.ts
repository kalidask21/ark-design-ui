import * as React from "react";

/* Browser speech APIs: recognition is Chrome/Edge/Safari (webkit prefix), synthesis is everywhere. */
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
};
const getRecognition = (): (new () => Recognition) | undefined =>
  typeof window === "undefined" ? undefined : ((window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition);

export interface UseSpeechRecognitionOptions {
  /** BCP 47 language. Default: the page's lang, else the browser's. */
  lang?: string;
  /** Called with the final text when the person stops talking. */
  onFinal?: (text: string) => void;
}

/** Speech to text with live interim results. `supported` is false where the browser has no recognition. */
export function useSpeechRecognition({ lang, onFinal }: UseSpeechRecognitionOptions = {}) {
  const supported = !!getRecognition();
  const [listening, setListening] = React.useState(false);
  const [transcript, setTranscript] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const rec = React.useRef<Recognition | null>(null);
  const finalRef = React.useRef("");
  const onFinalRef = React.useRef(onFinal);
  onFinalRef.current = onFinal;

  const stop = React.useCallback(() => rec.current?.stop(), []);
  const start = React.useCallback(() => {
    const Ctor = getRecognition();
    if (!Ctor) return;
    rec.current?.abort();
    const r = new Ctor();
    r.lang = lang || (typeof document !== "undefined" ? document.documentElement.lang : "") || navigator.language;
    r.continuous = false;
    r.interimResults = true;
    finalRef.current = "";
    setTranscript("");
    setError(null);
    r.onresult = (e: any) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalRef.current += res[0].transcript;
        else interim += res[0].transcript;
      }
      setTranscript((finalRef.current + interim).trim());
    };
    r.onerror = (e: any) => {
      const code = e?.error;
      setError(
        code === "not-allowed" || code === "service-not-allowed"
          ? "Microphone access is blocked. Allow it in your browser's site settings to talk instead of type."
          : code === "no-speech"
            ? "Didn't catch that. Tap the mic and try again."
            : code === "audio-capture"
              ? "No microphone found."
              : code === "aborted"
                ? null
                : "Voice input stopped. Try again or type your message.",
      );
    };
    r.onend = () => {
      setListening(false);
      rec.current = null;
      const text = finalRef.current.trim();
      if (text) onFinalRef.current?.(text);
    };
    rec.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      setError("Voice input couldn't start. Try again.");
    }
  }, [lang]);

  React.useEffect(() => () => rec.current?.abort(), []);
  return { supported, listening, transcript, error, start, stop, toggle: () => (rec.current ? stop() : start()), clearError: () => setError(null) };
}

/** Read text aloud. Strips URLs so they aren't spelled out. */
export function useSpeechSynthesis({ lang }: { lang?: string } = {}) {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
  const [speaking, setSpeaking] = React.useState(false);
  const speak = React.useCallback(
    (text: string) => {
      if (!supported) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/https?:\/\/\S+/g, "the link"));
      if (lang) u.lang = lang;
      u.onstart = () => setSpeaking(true);
      u.onend = u.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(u);
    },
    [supported, lang],
  );
  const cancel = React.useCallback(() => {
    if (supported) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);
  React.useEffect(() => cancel, [cancel]);
  return { supported, speaking, speak, cancel };
}
