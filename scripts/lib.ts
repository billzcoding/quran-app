import { createClient } from "@supabase/supabase-js";

/** Shared helpers for the content pipeline. */

export function env(key: string, fallback?: string): string {
  const v = process.env[key] ?? fallback;
  if (!v) {
    console.error(`Missing env var: ${key}. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
  return v;
}

export function admin() {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false },
  });
}

/** fetch JSON with a couple of retries — the public APIs occasionally hiccup. */
export async function getJSON<T>(url: string, tries = 3): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
      return (await r.json()) as T;
    } catch (e) {
      lastErr = e;
      await sleep(500 * (i + 1));
    }
  }
  throw lastErr;
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Insert in batches to stay under payload limits. */
export async function insertBatched<T>(
  client: ReturnType<typeof admin>,
  table: string,
  rows: T[],
  size = 500,
  onConflict?: string,
) {
  for (let i = 0; i < rows.length; i += size) {
    const chunk = rows.slice(i, i + size);
    const q = client.from(table).upsert(chunk as any, onConflict ? { onConflict } : undefined);
    const { error } = await q;
    if (error) throw new Error(`${table} insert failed: ${error.message}`);
    process.stdout.write(`  ${table}: ${Math.min(i + size, rows.length)}/${rows.length}\r`);
  }
  process.stdout.write("\n");
}
