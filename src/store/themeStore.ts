import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import { createJSONStorage, persist, StateStorage } from "zustand/middleware";

import type { AppThemeMode } from "../theme/themes";

const secureStoreStorage: StateStorage = {
  getItem: async (name) => (await SecureStore.getItemAsync(name)) ?? null,
  setItem: async (name, value) => {
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name) => {
    await SecureStore.deleteItemAsync(name);
  },
};

type ThemeState = {
  mode: AppThemeMode;
  motionEnabled: boolean;
  hasHydrated: boolean;
  setMode: (mode: AppThemeMode) => void;
  setMotionEnabled: (value: boolean) => void;
  setHasHydrated: (value: boolean) => void;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: "light",
      motionEnabled: true,
      hasHydrated: false,
      setMode: (mode) => set({ mode }),
      setMotionEnabled: (motionEnabled) => set({ motionEnabled }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: "BARAQ_THEME_SETTINGS",
      storage: createJSONStorage(() => secureStoreStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({
        mode: state.mode,
        motionEnabled: state.motionEnabled,
      }),
    },
  ),
);
