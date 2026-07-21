import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/lib/supabase";

const ymd = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/**
 * Daily streak, scoped to the signed-in user (falls back to a "guest" bucket).
 * Keying by user id means a new account starts fresh instead of inheriting the
 * streak left on the device by a previous account.
 */
export function useStreak() {
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      const key = `qc.streak.${data.user?.id ?? "guest"}`;

      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);

      let count = 1;
      try {
        const raw = await AsyncStorage.getItem(key);
        if (raw) {
          const { count: c, last } = JSON.parse(raw);
          if (last === ymd(today)) count = c;
          else if (last === ymd(yesterday)) count = (c ?? 0) + 1;
          else count = 1;
        }
      } catch {
        /* ignore */
      }
      await AsyncStorage.setItem(key, JSON.stringify({ count, last: ymd(today) }));
      setStreak(count);
    })();
  }, []);

  return streak;
}
