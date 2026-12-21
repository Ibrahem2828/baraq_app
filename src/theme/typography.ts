import { FONT_FAMILIES } from "../config/fonts";
import { ThemeColorPath } from "./colors";

export const fontFamilies = {
  regular: FONT_FAMILIES.regular,
  medium: FONT_FAMILIES.medium,
  semiBold: FONT_FAMILIES.semiBold,
  bold: FONT_FAMILIES.bold,
  mono: FONT_FAMILIES.mono,
} as const;

export const fontWeights = {
  regular: "400",
  medium: "500",
  semiBold: "600",
  bold: "700",
} as const;

export const fontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
} as const;

export const lineHeights = {
  xs: 18,
  sm: 20,
  md: 24,
  lg: 28,
  xl: 30,
  "2xl": 34,
  "3xl": 42,
  "4xl": 52,
} as const;

// Arabic is a connected script: any non-zero tracking breaks letter joining. Every variant uses 0.
export const letterSpacing = {
  normal: 0,
} as const;

type TextVariantConfig = {
  colorToken: ThemeColorPath;
  fontFamily: string;
  fontSize: number;
  fontWeight: (typeof fontWeights)[keyof typeof fontWeights];
  letterSpacing: number;
  lineHeight: number;
};

export const textVariants = {
  display: {
    colorToken: "text.primary",
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes["4xl"],
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights["4xl"],
    letterSpacing: letterSpacing.normal,
  },
  h1: {
    colorToken: "text.primary",
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes["3xl"],
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights["3xl"],
    letterSpacing: letterSpacing.normal,
  },
  h2: {
    colorToken: "text.primary",
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes["2xl"],
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights["2xl"],
    letterSpacing: letterSpacing.normal,
  },
  h3: {
    colorToken: "text.primary",
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.semiBold,
    lineHeight: lineHeights.xl,
    letterSpacing: letterSpacing.normal,
  },
  title: {
    colorToken: "text.primary",
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.semiBold,
    lineHeight: lineHeights.lg,
    letterSpacing: letterSpacing.normal,
  },
  subtitle: {
    colorToken: "text.secondary",
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.md,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.md,
    letterSpacing: letterSpacing.normal,
  },
  body: {
    colorToken: "text.primary",
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.md,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.md,
    letterSpacing: letterSpacing.normal,
  },
  bodySmall: {
    colorToken: "text.secondary",
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.sm,
    letterSpacing: letterSpacing.normal,
  },
  caption: {
    colorToken: "text.muted",
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.xs,
    letterSpacing: letterSpacing.normal,
  },
  button: {
    colorToken: "text.inverse",
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semiBold,
    lineHeight: lineHeights.md,
    letterSpacing: letterSpacing.normal,
  },
  label: {
    colorToken: "text.secondary",
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.sm,
    letterSpacing: letterSpacing.normal,
  },
} satisfies Record<string, TextVariantConfig>;

export const typography = {
  fontFamilies,
  fontWeights,
  fontSizes,
  lineHeights,
  letterSpacing,
  textVariants,
} as const;

export type FontFamilyKey = keyof typeof fontFamilies;
export type FontWeightKey = keyof typeof fontWeights;
export type TextVariantName = keyof typeof textVariants;
