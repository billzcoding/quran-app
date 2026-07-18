import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "qc.streak";

const ymd = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/**
 * Daily streak: increments once per calendar day the app is opened, resets if a
 * day is missed. Stored locally so it works for guests and signed-in users.
 */
export function useStreak() {
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    (async () => {
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);

      let count = 1;
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const { count: c, last } = JSON.parse(raw);
          if (last === ymd(today)) {
            count = c; // already counted today
          } else if (last === ymd(yesterday)) {
            count = (c ?? 0) + 1; // consecutive day
          } else {
            count = 1; // streak broken
          }
        }
      } catch {
        /* ignore */
      }
      await AsyncStorage.setItem(KEY, JSON.stringify({ count, last: ymd(today) }));
      setStreak(count);
    })();
  }, []);

  return streak;
}
