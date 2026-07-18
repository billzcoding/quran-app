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
const MODEL = process.env.GEMINI_CHAT_MODEL || "gemini-flash-latest";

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
    res.status(500).json({ error: e?.message ?? "Learn request failed" });
  }
}

/**
 * Robustly extract a single JSON object from an LLM response that may include
 * code fences, leading prose, or trailing text after the JSON.
 */
function extractJson(text: string): any {
  const cleaned = text.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    /* fall through */
  }
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return JSON.parse(cleaned.slice(start, end + 1));
  }
  throw new Error("Model did not return valid JSON.");
}
