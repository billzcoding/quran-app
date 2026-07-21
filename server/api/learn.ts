import type { VercelRequest, VercelResponse } from "@vercel/node";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { applyCors } from "../lib/cors";

/**
 * POST /api/learn   { arabic: string, translation?: string, reference?: string }
 *
 * Returns a word-by-word teaching breakdown of a Qur'anic ayah:
 *   { words: [{ arabic, transliteration, meaning }], summary }
 * Powered by Gemini in JSON mode so the client can render an interactive lesson.
 */
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const MODEL = process.env.GEMINI_CHAT_MODEL || "gemini-2.5-flash-lite";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { arabic, translation, reference } = (req.body ?? {}) as {
    arabic?: string;
    translation?: string;
    reference?: string;
  };
  if (!arabic) {
    res.status(400).json({ error: "Missing 'arabic'." });
    return;
  }

  try {
    const model = genAI.getGenerativeModel({
      model: MODEL,
      generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
    });

    const prompt = `You are an Arabic teacher for the Qur'an. Break the following ayah into its individual words IN ORDER.
For EACH word give:
- "arabic": the exact Arabic word (as it appears)
- "transliteration": simple Latin transliteration a beginner can read
- "meaning": a concise English meaning (1-4 words)

Also provide:
- "summary": one clear sentence explaining the meaning of the whole ayah.

Return STRICT JSON of the shape:
{"words":[{"arabic":"","transliteration":"","meaning":""}],"summary":""}

Ayah${reference ? ` (${reference})` : ""}: ${arabic}
${translation ? `Reference translation: ${translation}` : ""}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = extractJson(text);

    res.status(200).json({
      words: Array.isArray(parsed.words) ? parsed.words : [],
      summary: parsed.summary ?? translation ?? "",
    });
  } catch (e: any) {
    const msg = e?.message ?? "Learn request failed";
    const rateLimited = /429|quota|rate limit|too many requests/i.test(msg);
    res.status(rateLimited ? 429 : 500).json({
      error: rateLimited
        ? "The free AI quota is used up right now. Please wait a minute and try again."
        : msg,
    });
  }
}

/**
 * Robustly extract a single JSON object from an LLM response that may include
 * code fences, leading prose, or trailing text/extra objects after the JSON.
 * We scan for the FIRST balanced {...} object (string-aware), which avoids the
 * "Unexpected non-whitespace character after JSON" error you get from naively
 * slicing first-"{" to last-"}" when the model appends anything afterwards.
 */
function extractJson(text: string): any {
  const cleaned = text.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    /* fall through to balanced-object scan */
  }

  const start = cleaned.indexOf("{");
  if (start < 0) throw new Error("Model did not return valid JSON.");

  let depth = 0;
  let inString = false;
  let escaped = false;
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
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        // Found the end of the first complete object.
        return JSON.parse(cleaned.slice(start, i + 1));
      }
    }
  }
  throw new Error("Model did not return valid JSON.");
}
