import { useMemo } from "react";
import { useColorScheme } from "react-native";
import { DefaultTheme, Theme as NavigationTheme } from "@react-navigation/native";

import { resolveColor, type ThemeColorPath } from "../theme";
import { appThemes, type AppThemeMode } from "../theme/themes";
import { useThemeStore, type ThemePreference } from "../store/themeStore";

type ColorValue = ThemeColorPath | string;

export const resolveThemeMode = (
  preference: ThemePreference,
  systemScheme: "light" | "dark" | "unspecified" | null | undefined,
): AppThemeMode => (preference === "system" ? (systemScheme === "dark" ? "dark" : "light") : preference);

export const useAppTheme = () => {
  const preference = useThemeStore((state) => state.preference);
  const systemScheme = useColorScheme();
  const motionEnabled = useThemeStore((state) => state.motionEnabled);
  const hasHydrated = useThemeStore((state) => state.hasHydrated);
  const setPreference = useThemeStore((state) => state.setPreference);
  const setMotionEnabled = useThemeStore((state) => state.setMotionEnabled);

  const mode: AppThemeMode = resolveThemeMode(preference, systemScheme);
  const activeTheme = appThemes[mode];
  const colors = activeTheme.colors;

  const navigationTheme = useMemo<NavigationTheme>(
    () => ({
      ...DefaultTheme,
      dark: mode !== "light",
      colors: {
        ...DefaultTheme.colors,
        primary: colors.brand.primary,
        background: colors.surface.background,
        card: colors.surface.card,
        text: colors.text.primary,
        border: colors.surface.border,
        notification: colors.brand.red,
      },
    }),
    [colors, mode],
  );

  return {
    mode,
    preference,
    colors,
    theme: activeTheme,
    navigationTheme,
    motionEnabled,
    hasHydrated,
    isLight: mode === "light",
    isDark: mode === "dark",
    isFire: mode === "fire",
    setPreference,
    setMotionEnabled,
    resolveColor: (value: ColorValue) => resolveColor(value, colors),
  };
};

export const themeModeOptions: { label: string; value: ThemePreference }[] = [
  { label: "حسب الجهاز", value: "system" },
  { label: "فاتح", value: "light" },
  { label: "ليلي", value: "dark" },
  { label: "ناري", value: "fire" },
];
