import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import { createJSONStorage, persist, StateStorage } from "zustand/middleware";

import type { AppThemeMode } from "../theme/themes";

/**
 * `system` follows the device's light/dark setting live (see useAppTheme); any other value is an
 * explicit choice made in Settings and is never overridden by the device.
 */
export type ThemePreference = AppThemeMode | "system";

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
  preference: ThemePreference;
  motionEnabled: boolean;
  hasHydrated: boolean;
  setPreference: (preference: ThemePreference) => void;
  setMotionEnabled: (value: boolean) => void;
  setHasHydrated: (value: boolean) => void;
};

const isThemeMode = (value: unknown): value is AppThemeMode =>
  value === "light" || value === "dark" || value === "fire";

export const migrateThemeState = (persisted: unknown, version: number) => {
  const state = (persisted ?? {}) as { mode?: unknown; preference?: unknown; motionEnabled?: unknown };

  if (version >= 1) {
    return state as Pick<ThemeState, "preference" | "motionEnabled">;
  }

  return {
    preference: isThemeMode(state.mode) ? state.mode : "system",
    motionEnabled: typeof state.motionEnabled === "boolean" ? state.motionEnabled : true,
  } as Pick<ThemeState, "preference" | "motionEnabled">;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      preference: "system",
      motionEnabled: true,
      hasHydrated: false,
      setPreference: (preference) => set({ preference }),
      setMotionEnabled: (motionEnabled) => set({ motionEnabled }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: "BARAQ_THEME_SETTINGS",
      version: 1,
      // v0 stored the visible theme as `mode`, even when it was only the install-time default.
      // Keep it as an explicit preference so an upgrade never changes what a student sees.
      migrate: migrateThemeState,
      storage: createJSONStorage(() => secureStoreStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({
        preference: state.preference,
        motionEnabled: state.motionEnabled,
      }),
    },
  ),
);
