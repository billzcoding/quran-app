/**
 * Parse Surah:Ayah citations out of the assistant's text so we can render them
 * as tappable chips that deep-link into the reader.
 * Matches patterns like "2:255" or "(Al-Baqarah 2:255)".
 */
export interface Citation {
  surah: number;
  ayah: number;
  label: string;
}

const CITATION_RE = /(\d{1,3}):(\d{1,3})/g;

export function extractCitations(text: string): Citation[] {
  const seen = new Set<string>();
  const out: Citation[] = [];
  for (const m of text.matchAll(CITATION_RE)) {
    const surah = Number(m[1]);
    const ayah = Number(m[2]);
    if (surah < 1 || surah > 114 || ayah < 1) continue;
    const key = `${surah}:${ayah}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ surah, ayah, label: key });
  }
  return out;
}
