/**
 * Minimal hand-written types for the Supabase schema.
 * Regenerate with: `supabase gen types typescript --project-id <id> > src/types/database.ts`
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          language: string;
          translation_id: string | null;
          reciter_id: string | null;
          tradition: string | null;
          goals: string[] | null;
          life_moment: string | null;
          streak_count: number;
          last_active: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & {
          id: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
      surahs: {
        Row: {
          id: number;
          name_ar: string;
          name_en: string;
          name_translation: string | null;
          revelation_place: string | null;
          ayah_count: number;
        };
        Insert: Database["public"]["Tables"]["surahs"]["Row"];
        Update: Partial<Database["public"]["Tables"]["surahs"]["Row"]>;
      };
      ayahs: {
        Row: {
          id: number;
          surah_id: number;
          number_in_surah: number;
          text_uthmani: string;
          transliteration: string | null;
          juz: number | null;
          page: number | null;
        };
        Insert: Database["public"]["Tables"]["ayahs"]["Row"];
        Update: Partial<Database["public"]["Tables"]["ayahs"]["Row"]>;
      };
      translations: {
        Row: {
          id: number;
          ayah_id: number;
          edition: string;
          lang: string;
          text: string;
        };
        Insert: Omit<Database["public"]["Tables"]["translations"]["Row"], "id">;
        Update: Partial<Database["public"]["Tables"]["translations"]["Row"]>;
      };
      bookmarks: {
        Row: {
          id: number;
          user_id: string;
          ayah_id: number;
          note: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          ayah_id: number;
          note?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["bookmarks"]["Row"]>;
      };
    };
    Views: Record<string, never>;
    Functions: {
      match_ayahs: {
        Args: { query_embedding: number[]; match_count: number };
        Returns: {
          ayah_id: number;
          surah_id: number;
          number_in_surah: number;
          text: string;
          similarity: number;
        }[];
      };
    };
    Enums: Record<string, never>;
  };
}
