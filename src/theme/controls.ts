// Shared dimensions in native layout units. Preserve the platform text scale.
export const controls = {
  target: 48,
  buttonHeight: { sm: 48, md: 50, lg: 56 },
  inputHeight: { single: 52, multi: 112 },
  icon: { normal: 20, large: 52 },
  overlay: { dialogWidth: 480, sheetWidth: 680 },
  track: 10,
  pressedOpacity: 0.98,
  errorInk: { light: "#A61F28", dark: "#FF969E", fire: "#FDA4AF" },
} as const;

// All theme palette inputs are opaque six-digit hex colors.
function luminance(hex: string) {
  const channel = (index: number) => {
    const v = parseInt(hex.slice(index, index + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return channel(1) * 0.2126 + channel(3) * 0.7152 + channel(5) * 0.0722;
}

export function contrastRatio(a: string, b: string) {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

export function readableInk(foreground: string, background: string, fallback = foreground) {
  if (contrastRatio(foreground, background) >= 4.5) return foreground;
  if (fallback !== foreground && contrastRatio(fallback, background) >= 4.5) return fallback;
  return luminance(background) > 0.179 ? "#000000" : "#FFFFFF";
}

export function progressFraction(value: number) {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : null;
}
