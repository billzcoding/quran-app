import type { VercelRequest, VercelResponse } from "@vercel/node";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { applyCors } from "../lib/cors";

/**
 * POST /api/study   { query: string }   (a topic or a life situation)
 *
 * Returns a structured, reference-rich study of what the Qur'an teaches:
 *   { title, overview, verses: [{ reference, quote, insight }], lessons: [string] }
 * The heart of the app's mission: understanding the Qur'an's themes, not just
 * reading or memorizing. Non-sectarian, cites real Surah:Ayah references.
 */
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const MODEL = process.env.GEMINI_CHAT_MODEL || "gemini-2.5-flash-lite";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  const { query } = (req.body ?? {}) as { query?: string };
  if (!query) {
    res.status(400).json({ error: "Missing 'query'." });
    return;
  }

  try {
    const model = genAI.getGenerativeModel({
      model: MODEL,
      generationConfig: { responseMimeType: "application/json", temperature: 0.35 },
    });

    const prompt = `You are a warm, knowledgeable teacher of the Qur'an. A user wants to UNDERSTAND what the Qur'an teaches about the following topic or life situation: "${query}".

Produce a study that helps them understand the theme and its lessons. Be accurate, non-sectarian, and only cite REAL Qur'anic verses with correct references.

Return STRICT JSON of this exact shape:
{
  "title": "a short clear title",
  "overview": "2-4 sentences explaining what the Qur'an teaches about this",
  "verses": [
    { "reference": "Surah Name Surah:Ayah", "quote": "faithful English translation of the verse", "insight": "1-2 sentences on what this verse teaches about the topic" }
  ],
  "lessons": ["a concise practical takeaway", "another takeaway", "another"]
}

Include 3-5 relevant verses with accurate references, and 3-4 lessons. Do not include anything outside the JSON.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = extractJson(text);

    res.status(200).json({
      title: parsed.title ?? query,
      overview: parsed.overview ?? "",
      verses: Array.isArray(parsed.verses) ? parsed.verses : [],
      lessons: Array.isArray(parsed.lessons) ? parsed.lessons : [],
    });
  } catch (e: any) {
    const msg = e?.message ?? "Study request failed";
    const rateLimited = /429|quota|rate limit|too many requests/i.test(msg);
    res.status(rateLimited ? 429 : 500).json({
      error: rateLimited
        ? "The free AI quota is used up right now. Please wait a minute and try again."
        : msg,
    });
  }
}

function extractJson(text: string): any {
  const cleaned = text.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    /* fall through to balanced-object scan */
  }
  const start = cleaned.indexOf("{");
  if (start < 0) throw new Error("Model did not return valid JSON.");
  let depth = 0, inString = false, escaped = false;
  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return JSON.parse(cleaned.slice(start, i + 1));
  }
  throw new Error("Model did not return valid JSON.");
}
