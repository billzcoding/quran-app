import type { VercelRequest, VercelResponse } from "@vercel/node";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabaseAdmin } from "../lib/supabaseAdmin";
import { SYSTEM_PROMPT, buildContextBlock, RetrievedAyah } from "../lib/prompt";
import { applyCors } from "../lib/cors";

/**
 * POST /api/chat   { message: string, history?: {role, content}[] }
 *
 * The RAG pipeline (the app's technical centerpiece):
 *   1. Embed the user's question with Gemini (`gemini-embedding-001`, 3072 dims)
 *      — MUST match the model used to embed the ayat, so vectors are comparable.
 *   2. Vector-search the closest ayat in Supabase (match_ayahs on ayahs.embedding).
 *   3. Prepend the retrieved, cited context and a safety-constrained system prompt.
 *   4. Stream the Gemini answer back to the app as plain-text chunks.
 */
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const EMBED_MODEL = process.env.GEMINI_EMBED_MODEL || "gemini-embedding-001";
// gemini-2.5-flash-lite has the largest free-tier daily quota (~1,000 req/day),
// unlike the newest gemini-3.5-flash (only ~20/day free). Override via env.
const CHAT_MODEL = process.env.GEMINI_CHAT_MODEL || "gemini-2.5-flash-lite";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { message, history = [] } = (req.body ?? {}) as {
    message?: string;
    history?: { role: "user" | "assistant"; content: string }[];
  };

  if (!message || typeof message !== "string") {
    res.status(400).json({ error: "Missing 'message'." });
    return;
  }

  try {
    // 1. Embed the question (same model + dims as the stored ayah embeddings).
    const embedModel = genAI.getGenerativeModel({ model: EMBED_MODEL });
    const embedRes = await embedModel.embedContent(message);
    const queryEmbedding = embedRes.embedding.values;

    // 2. Retrieve the closest ayat.
    const { data: matches, error } = await supabaseAdmin.rpc("match_ayahs", {
      query_embedding: queryEmbedding,
      match_count: 6,
    });
    if (error) throw error;
    const ayat = (matches ?? []) as RetrievedAyah[];

    // 3. Compose the grounded prompt. Gemini uses systemInstruction for the
    //    system prompt and a 'user'/'model' turn history.
    const chatModel = genAI.getGenerativeModel({
      model: CHAT_MODEL,
      systemInstruction: SYSTEM_PROMPT,
    });

    const contents = [
      ...history.map((h) => ({
        role: h.role === "assistant" ? "model" : "user",
        parts: [{ text: h.content }],
      })),
      {
        role: "user",
        parts: [{ text: `${buildContextBlock(ayat)}\n\nQUESTION: ${message}` }],
      },
    ];

    // 4. Stream the answer.
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");

    const result = await chatModel.generateContentStream({ contents });
    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) res.write(text);
    }
    res.end();
  } catch (e: any) {
    if (res.headersSent) {
      res.end();
    } else {
      const msg = e?.message ?? "Chat failed";
      const rateLimited = /429|quota|rate limit|too many requests/i.test(msg);
      res.status(rateLimited ? 429 : 500).json({
        error: rateLimited ? "The free AI quota is used up right now. Please wait a minute and try again." : msg,
      });
    }
  }
}
