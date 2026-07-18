import { createClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase client.
 *
 * Prefers the service-role key (bypasses RLS — needed if the server ever writes
 * on the user's behalf), but falls back to the anon key, which is enough for the
 * RAG retrieval this endpoint does (match_ayahs only reads public content tables).
 * Never expose the service-role key to the client.
 */
const key =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  "";

if (!process.env.SUPABASE_URL || !key) {
  console.warn(
    "[supabaseAdmin] Missing SUPABASE_URL or a Supabase key (service-role or anon).",
  );
}

export const supabaseAdmin = createClient(process.env.SUPABASE_URL || "", key, {
  auth: { persistSession: false },
});
