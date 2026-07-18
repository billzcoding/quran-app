import { useEffect, useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type HifzStatus = "learning" | "memorized";
const KEY = "qc.hifz";

/**
 * Local memorization (Hifz) tracker. Stores a map of ayah id → status.
 * Kept in AsyncStorage so it works offline and for guests.
 */
export function useHifz() {
  const [map, setMap] = useState<Record<number, HifzStatus>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => {
      if (raw) setMap(JSON.parse(raw));
      setLoaded(true);
    });
  }, []);

  const cycle = useCallback((ayahId: number) => {
    setMap((prev) => {
      const cur = prev[ayahId];
      const next = { ...prev };
      if (!cur) next[ayahId] = "learning";
      else if (cur === "learning") next[ayahId] = "memorized";
      else delete next[ayahId];
      AsyncStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { map, cycle, loaded };
}

export async function getHifzMap(): Promise<Record<number, HifzStatus>> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : {};
}
