import { CHARACTERS, type CharacterKey } from "../../config/constants";
import { appThemes, type AppThemeMode } from "../themes";

type CharacterFamily = "pink" | "purple" | "red" | "blue" | "green";

/**
 * Canonical character colour families:
 * خلاصة = pink, صدى = purple, خُطى = red, فاحص = blue, رشيد = green.
 */
const CANONICAL: Record<CharacterKey, { family: CharacterFamily; light: string }> = {
  kholasa: { family: "pink", light: "#D6417F" },
  sada: { family: "purple", light: "#7B3FF2" },
  khota: { family: "red", light: "#C92A35" },
  fahes: { family: "blue", light: "#1B8EF3" },
  rasheed: { family: "green", light: "#1FA463" },
};

const CHARACTER_KEYS = Object.keys(CANONICAL) as CharacterKey[];
const THEME_MODES: AppThemeMode[] = ["light", "dark", "fire"];

/** Inclusive hue window in degrees; `to` may exceed 360 to wrap past red. */
const HUE_FAMILIES: Record<CharacterFamily, { from: number; to: number }> = {
  red: { from: 345, to: 375 }, // 345°..360° and 0°..15°
  pink: { from: 300, to: 345 },
  purple: { from: 250, to: 300 },
  blue: { from: 195, to: 235 },
  green: { from: 115, to: 165 },
};

const hueOf = (hex: string): number => {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return 0;
  const raw = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return (raw * 60 + 360) % 360;
};

const inFamily = (hex: string, family: CharacterFamily): boolean => {
  const hue = hueOf(hex);
  const { from, to } = HUE_FAMILIES[family];
  return (hue >= from && hue <= to) || (hue + 360 >= from && hue + 360 <= to);
};

const hueDistance = (a: number, b: number): number => {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
};

describe("character colours", () => {
  it("declares the canonical colour family for each character", () => {
    for (const key of CHARACTER_KEYS) {
      expect({ key, colorKey: CHARACTERS[key].colorKey }).toEqual({
        key,
        colorKey: CANONICAL[key].family,
      });
    }
  });

  it("locks the light theme character tokens to the canonical colours", () => {
    for (const key of CHARACTER_KEYS) {
      expect({ key, color: appThemes.light.colors.characters[key] }).toEqual({
        key,
        color: CANONICAL[key].light,
      });
    }
  });

  it.each(THEME_MODES)("%s theme keeps every character in its canonical hue family", (mode) => {
    for (const key of CHARACTER_KEYS) {
      const color = appThemes[mode].colors.characters[key];
      expect({ key, color, canonical: inFamily(color, CANONICAL[key].family) }).toEqual({
        key,
        color,
        canonical: true,
      });
    }
  });

  it("uses the approved Stitch companion palette in dark mode", () => {
    expect(appThemes.dark.colors.characters).toEqual({
      khota: "#E0725F", fahes: "#6FB2E8", kholasa: "#E37DA0", rasheed: "#6BCB74", sada: "#A57AD1",
    });
  });

  it.each(["fire"] as const)("%s theme stays close to the light hue of each character", (mode) => {
    for (const key of CHARACTER_KEYS) {
      const lightHue = hueOf(appThemes.light.colors.characters[key]);
      const themeHue = hueOf(appThemes[mode].colors.characters[key]);
      expect({ key, withinFamily: hueDistance(lightHue, themeHue) <= 25 }).toEqual({
        key,
        withinFamily: true,
      });
    }
  });

  it.each(THEME_MODES)("%s theme gives every character its own colour", (mode) => {
    const colors = appThemes[mode].colors.characters;
    expect(new Set(CHARACTER_KEYS.map((key) => colors[key])).size).toBe(CHARACTER_KEYS.length);
  });
});
