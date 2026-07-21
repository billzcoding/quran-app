import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";

/**
 * Cross-platform speech-to-text.
 *
 * Web: uses the browser's built-in SpeechRecognition (Chrome/Edge) — free, no
 * API key. Native: not wired here (iOS keyboard dictation covers it), so
 * `supported` is false and the mic button is hidden.
 *
 * Callbacks fire with live (interim) text and the final transcript.
 */
export function useVoiceInput(opts: {
  onInterim?: (text: string) => void;
  onFinal?: (text: string) => void;
  lang?: string;
}) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<any>(null);

  const supported =
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  useEffect(() => {
    if (!supported) return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = opts.lang || "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    rec.onresult = (e: any) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
      }
      const isFinal = e.results[e.results.length - 1].isFinal;
      if (isFinal) opts.onFinal?.(text.trim());
      else opts.onInterim?.(text);
    };
    rec.onerror = (e: any) => {
      setError(e?.error ?? "voice error");
      setListening(false);
    };
    rec.onend = () => setListening(false);

    recRef.current = rec;
    return () => {
      try {
        rec.stop();
      } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supported]);

  const start = () => {
    if (!recRef.current || listening) return;
    setError(null);
    try {
      recRef.current.start();
      setListening(true);
    } catch {
      /* already started */
    }
  };
  const stop = () => {
    try {
      recRef.current?.stop();
    } catch {}
    setListening(false);
  };
  const toggle = () => (listening ? stop() : start());

  return { supported: !!supported, listening, error, start, stop, toggle };
}
