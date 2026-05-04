import { useMemo } from "react";
import { DefaultTheme, Theme as NavigationTheme } from "@react-navigation/native";

import { resolveColor, type ThemeColorPath } from "../theme";
import { appThemes, type AppThemeMode } from "../theme/themes";
import { useThemeStore } from "../store/themeStore";

type ColorValue = ThemeColorPath | string;

export const useAppTheme = () => {
  const mode = useThemeStore((state) => state.mode);
  const motionEnabled = useThemeStore((state) => state.motionEnabled);
  const hasHydrated = useThemeStore((state) => state.hasHydrated);
  const setMode = useThemeStore((state) => state.setMode);
  const setMotionEnabled = useThemeStore((state) => state.setMotionEnabled);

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
    colors,
    theme: activeTheme,
    navigationTheme,
    motionEnabled,
    hasHydrated,
    isLight: mode === "light",
    isDark: mode === "dark",
    isFire: mode === "fire",
    setMode,
    setMotionEnabled,
    resolveColor: (value: ColorValue) => resolveColor(value, colors),
  };
};

export const themeModeOptions: Array<{ label: string; value: AppThemeMode }> = [
  { label: "فاتح", value: "light" },
  { label: "ليلي", value: "dark" },
  { label: "ناري", value: "fire" },
];
