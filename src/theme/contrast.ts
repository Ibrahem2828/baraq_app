/**
 * WCAG 2.x contrast helpers for theme colours. Pure functions on `#rgb`, `#rrggbb` or `#rrggbbaa`
 * hex strings (alpha is ignored). Used to keep text readable on tinted chips and to test the
 * theme tokens, so a token edit that breaks readability fails a unit test.
 */

type Rgb = [number, number, number];

const parseHex = (hex: string): Rgb => {
  const value = hex.trim().replace(/^#/, "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value.slice(0, 6);

  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    throw new Error(`Unsupported colour value: ${hex}`);
  }

  const parsed = parseInt(full, 16);
  return [(parsed >> 16) & 255, (parsed >> 8) & 255, parsed & 255];
};

const toHex = ([red, green, blue]: Rgb): string =>
  `#${[red, green, blue]
    .map((channel) => Math.round(Math.max(0, Math.min(255, channel))).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;

export const relativeLuminance = (hex: string): number => {
  const [red, green, blue] = parseHex(hex).map((channel) => {
    const unit = channel / 255;
    return unit <= 0.03928 ? unit / 12.92 : Math.pow((unit + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

export const contrastRatio = (foreground: string, background: string): number => {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
};

/** Linear mix in sRGB: `amount` 0 returns `from`, 1 returns `to`. */
export const mixColors = (from: string, to: string, amount: number): string => {
  const start = parseHex(from);
  const end = parseHex(to);
  const weight = Math.max(0, Math.min(1, amount));
  return toHex([
    start[0] + (end[0] - start[0]) * weight,
    start[1] + (end[1] - start[1]) * weight,
    start[2] + (end[2] - start[2]) * weight,
  ]);
};

/**
 * Returns `foreground` unchanged when it already reaches `minimum` against `background`;
 * otherwise moves it toward black (light backgrounds) or white (dark backgrounds) in small steps,
 * keeping its hue as long as possible, until the ratio is met.
 */
export const ensureContrast = (foreground: string, background: string, minimum = 4.5): string => {
  if (contrastRatio(foreground, background) >= minimum) {
    return foreground;
  }

  const target = relativeLuminance(background) > 0.5 ? "#000000" : "#FFFFFF";

  for (let step = 1; step <= 20; step += 1) {
    const candidate = mixColors(foreground, target, step / 20);
    if (contrastRatio(candidate, background) >= minimum) {
      return candidate;
    }
  }

  return target;
};

/** The more readable of two candidate text colours on `background`. */
export const readableTextOn = (
  background: string,
  light = "#FFFFFF",
  dark = "#0B1220",
): string => (contrastRatio(light, background) >= contrastRatio(dark, background) ? light : dark);
