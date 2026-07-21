/**
 * Basmala handling.
 *
 * In the Uthmani source text, "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ" is prepended to the
 * FIRST ayah of every surah — except Al-Fatiha (surah 1, where the Basmala *is*
 * ayah 1) and At-Tawbah (surah 9, which has none). That's why the reader was
 * showing the Basmala glued onto the first verse. This splits it back out so the
 * Basmala can be rendered on its own line, everywhere consistently.
 */
export const BISMILLAH_AR = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";

// Strip Arabic diacritics (tashkeel, superscript alef, tatweel) for comparison.
const TASHKEEL = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
const normalize = (s: string) =>
  s.replace(TASHKEEL, "").replace(/[آأإٱ]/g, "ا").trim();

/**
 * If `text` is the first ayah of a surah that carries a leading Basmala, return
 * the ayah text WITHOUT it (and a flag). Otherwise returns the text unchanged.
 */
export function splitBismillah(
  surahId: number,
  numberInSurah: number,
  text: string,
): { hasBismillah: boolean; text: string } {
  if (numberInSurah !== 1 || surahId === 1 || surahId === 9 || !text) {
    return { hasBismillah: false, text };
  }
  const words = text.trim().split(/\s+/);
  if (words.length < 5) return { hasBismillah: false, text };
  const first4 = normalize(words.slice(0, 4).join(" "));
  if (first4 === "بسم الله الرحمن الرحيم") {
    return { hasBismillah: true, text: words.slice(4).join(" ").trim() };
  }
  return { hasBismillah: false, text };
}
