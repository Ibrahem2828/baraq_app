import * as Font from "expo-font";
import { Platform } from "react-native";

const defaultSans = Platform.select({
  ios: "System",
  android: "sans-serif",
  default: "System",
});

const defaultMono = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

export const FONT_FAMILIES = {
  regular: defaultSans ?? "System",
  medium: defaultSans ?? "System",
  semiBold: defaultSans ?? "System",
  bold: defaultSans ?? "System",
  mono: defaultMono ?? "monospace",
} as const;

export const FONT_ASSETS: Record<string, Font.FontSource> = {
  // Platform system fonts provide the current Arabic glyph fallback; custom licensed fonts can be registered here later.
};

export const loadFonts = async (): Promise<boolean> => {
  const fontKeys = Object.keys(FONT_ASSETS);

  if (fontKeys.length === 0) {
    return true;
  }

  await Font.loadAsync(FONT_ASSETS);
  return true;
};
