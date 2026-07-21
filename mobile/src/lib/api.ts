import { config } from "./config";
import { supabase } from "./supabase";

/**
 * Thin client for the Vercel API (health + AI chat).
 * Attaches the Supabase access token so the server can authorize requests.
 */
async function authHeader(): Promise<Record<string, string>> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token
    ? { Authorization: `Bearer ${session.access_token}` }
    : {};
}

export interface LearnWord {
  arabic: string;
  transliteration: string;
  meaning: string;
}

/** Word-by-word teaching breakdown of an ayah (via the Gemini /api/learn route). */
export async function learnAyah(
  arabic: string,
  translation?: string,
  reference?: string,
): Promise<{ words: LearnWord[]; summary: string }> {
  if (!config.apiBaseUrl) {
    throw new Error("API URL not set. Add EXPO_PUBLIC_API_URL to mobile/.env and restart.");
  }
  const res = await fetch(`${config.apiBaseUrl}/api/learn`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(await authHeader()) },
    body: JSON.stringify({ arabic, translation, reference }),
  });
  if (!res.ok) {
    let detail = "";
    try {
      detail = (await res.json())?.error ?? "";
    } catch {}
    throw new Error(`Learn request failed (${res.status}). ${detail}`.trim());
  }
  return res.json();
}

export interface StudyVerse {
  reference: string;
  quote: string;
  insight: string;
}
export interface StudyResult {
  title: string;
  overview: string;
  verses: StudyVerse[];
  lessons: string[];
}

/** Reference-rich study of a Qur'anic topic or life situation (via /api/study). */
export async function studyTopic(query: string): Promise<StudyResult> {
  if (!config.apiBaseUrl) {
    throw new Error("API URL not set. Add EXPO_PUBLIC_API_URL to mobile/.env and restart.");
  }
  const res = await fetch(`${config.apiBaseUrl}/api/study`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(await authHeader()) },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) {
    let detail = "";
    try {
      detail = (await res.json())?.error ?? "";
    } catch {}
    throw new Error(`Study request failed (${res.status}). ${detail}`.trim());
  }
  return res.json();
}

export async function checkHealth(): Promise<{ ok: boolean; service?: string }> {
  try {
    const res = await fetch(`${config.apiBaseUrl}/api/health`);
    if (!res.ok) return { ok: false };
    return (await res.json()) as { ok: boolean; service?: string };
  } catch {
    return { ok: false };
  }
}

/**
 * Streaming chat call. Yields text chunks as they arrive from the server's
 * RAG + LLM pipeline. (Server implemented in Phase 3.)
 */
export async function* streamChat(
  message: string,
  history: { role: "user" | "assistant"; content: string }[] = [],
): AsyncGenerator<string> {
  if (!config.apiBaseUrl) {
    throw new Error(
      "API URL not set. Add EXPO_PUBLIC_API_URL to mobile/.env (e.g. http://127.0.0.1:8001) and restart Expo with -c.",
    );
  }

  const res = await fetch(`${config.apiBaseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(await authHeader()) },
    body: JSON.stringify({ message, history }),
  });

  // If we get HTML back, the request hit the Expo web app instead of the API —
  // almost always a wrong/empty EXPO_PUBLIC_API_URL.
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("text/html")) {
    throw new Error(
      "The chat request reached the app itself, not the API. Check EXPO_PUBLIC_API_URL in mobile/.env points to your server (e.g. http://127.0.0.1:8001) and restart.",
    );
  }

  if (!res.ok) {
    let detail = "";
    try {
      detail = (await res.json())?.error ?? "";
    } catch {
      /* ignore */
    }
    throw new Error(`Chat request failed (${res.status}). ${detail}`.trim());
  }

  // Web (and modern browsers) expose a streaming body reader. React Native's
  // fetch does not, so we fall back to reading the whole response at once.
  const body: any = res.body;
  if (body && typeof body.getReader === "function") {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      yield decoder.decode(value, { stream: true });
    }
  } else {
    yield await res.text();
  }
}
