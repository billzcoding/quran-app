import type { VercelRequest, VercelResponse } from "@vercel/node";

/**
 * Apply permissive CORS so the Expo web build (localhost:8081) and the deployed
 * app can call the API. Returns true if the request was a preflight and has
 * already been ended by this function.
 */
export function applyCors(req: VercelRequest, res: VercelResponse): boolean {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return true;
  }
  return false;
}
