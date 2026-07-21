import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ONBOARDING_KEY = "qc.onboardingComplete";

export interface OnboardingProfile {
  role: string;
  language: string;
  translationId: string;
  reciterId: string;
  goals: string[];
  lifeMoment: string;
}

interface AppState {
  hydrated: boolean;
  onboardingComplete: boolean;
  draftProfile: Partial<OnboardingProfile>;
  hydrate: () => Promise<void>;
  setDraft: (patch: Partial<OnboardingProfile>) => void;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
}

/**
 * Lightweight app-level state. Persists only the "did the user finish
 * onboarding" flag; the profile itself lives in Supabase.
 */
export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  onboardingComplete: false,
  draftProfile: {},

  hydrate: async () => {
    const v = await AsyncStorage.getItem(ONBOARDING_KEY);
    set({ onboardingComplete: v === "true", hydrated: true });
  },

  setDraft: (patch) => set({ draftProfile: { ...get().draftProfile, ...patch } }),

  completeOnboarding: async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, "true");
    set({ onboardingComplete: true });
  },

  resetOnboarding: async () => {
    await AsyncStorage.removeItem(ONBOARDING_KEY);
    set({ onboardingComplete: false, draftProfile: {} });
  },
}));
