import type { VercelRequest, VercelResponse } from "@vercel/node";
import { applyCors } from "../lib/cors";

/**
 * GET /api/health
 * Readiness probe the mobile app pings on the Chat tab. Reports whether the
 * required env vars are present (without leaking their values).
 */
export default function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return;

  const checks = {
    supabase: Boolean(
      process.env.SUPABASE_URL &&
        (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY),
    ),
    gemini: Boolean(process.env.GEMINI_API_KEY),
  };

  res.status(200).json({
    ok: true,
    service: "quran-chat-api",
    time: new Date().toISOString(),
    env: checks,
  });
}
