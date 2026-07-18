import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "qc.settings";

export const RECITERS = [
  { id: "alafasy", name: "Mishary Alafasy" },
  { id: "abdulbasitmurattal", name: "Abdul Basit" },
  { id: "husary", name: "Al-Husary" },
  { id: "sudais", name: "As-Sudais" },
];

export const TRANSLATIONS = [
  { id: "en.sahih", name: "Sahih International" },
  { id: "en.pickthall", name: "Pickthall" },
  { id: "en.yusufali", name: "Yusuf Ali" },
];

interface SettingsState {
  reciterId: string;
  translationEdition: string;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setReciter: (id: string) => void;
  setTranslation: (id: string) => void;
}

/** User preferences (reciter, translation), persisted locally. */
export const useSettings = create<SettingsState>((set, get) => ({
  reciterId: "alafasy",
  translationEdition: "en.sahih",
  hydrated: false,
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) set({ ...JSON.parse(raw) });
    } catch {}
    set({ hydrated: true });
  },
  setReciter: (id) => {
    set({ reciterId: id });
    persist(get());
  },
  setTranslation: (id) => {
    set({ translationEdition: id });
    persist(get());
  },
}));

function persist(s: SettingsState) {
  AsyncStorage.setItem(KEY, JSON.stringify({ reciterId: s.reciterId, translationEdition: s.translationEdition }));
}
