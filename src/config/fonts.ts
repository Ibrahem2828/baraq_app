import * as Font from "expo-font";
import { Platform } from "react-native";

const defaultMono = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

/**
 * IBM Plex Sans Arabic (SIL Open Font License 1.1, see assets/fonts/OFL-IBMPlexSansArabic.txt),
 * one file per weight so Android measures and draws text with the same face. The family name of
 * each weight is its own font family; never combine these with a numeric fontWeight.
 */
export const FONT_FAMILIES = {
  regular: "IBMPlexSansArabic-Regular",
  medium: "IBMPlexSansArabic-Medium",
  semiBold: "IBMPlexSansArabic-SemiBold",
  bold: "IBMPlexSansArabic-Bold",
  mono: defaultMono ?? "monospace",
} as const;

export const FONT_ASSETS: Record<string, Font.FontSource> = {
  [FONT_FAMILIES.regular]: require("../../assets/fonts/IBMPlexSansArabic-Regular.ttf"),
  [FONT_FAMILIES.medium]: require("../../assets/fonts/IBMPlexSansArabic-Medium.ttf"),
  [FONT_FAMILIES.semiBold]: require("../../assets/fonts/IBMPlexSansArabic-SemiBold.ttf"),
  [FONT_FAMILIES.bold]: require("../../assets/fonts/IBMPlexSansArabic-Bold.ttf"),
};

export const loadFonts = async (): Promise<boolean> => {
  const fontKeys = Object.keys(FONT_ASSETS);

  if (fontKeys.length === 0) {
    return true;
  }

  await Font.loadAsync(FONT_ASSETS);
  return true;
};
