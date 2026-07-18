/**
 * Centralized runtime config read from EXPO_PUBLIC_* env vars.
 * Fails loudly in dev if something required is missing.
 */
const required = (key: string, value?: string) => {
  if (!value) {
    console.warn(`[config] Missing env var: ${key}. Check mobile/.env`);
  }
  return value ?? "";
};

export const config = {
  supabaseUrl: required(
    "EXPO_PUBLIC_SUPABASE_URL",
    process.env.EXPO_PUBLIC_SUPABASE_URL,
  ),
  supabaseAnonKey: required(
    "EXPO_PUBLIC_SUPABASE_ANON_KEY",
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  ),
  // Accept either name — the .env uses EXPO_PUBLIC_API_URL, earlier docs used
  // EXPO_PUBLIC_API_BASE_URL. Whichever is set wins.
  apiBaseUrl: required(
    "EXPO_PUBLIC_API_URL",
    process.env.EXPO_PUBLIC_API_URL || process.env.EXPO_PUBLIC_API_BASE_URL,
  ),
};
