import { contrastRatio } from "../contrast";
import { appThemes, type AppThemeMode } from "../themes";

const modes: AppThemeMode[] = ["light", "dark", "fire"];

describe.each(modes)("%s theme contrast", (mode) => {
  const { colors } = appThemes[mode];
  const surfaces = {
    background: colors.surface.background,
    card: colors.surface.card,
    muted: colors.surface.muted,
  };

  it.each(["primary", "secondary", "muted"] as const)("text.%s reads at 4.5:1 on every surface", (token) => {
    for (const [surfaceName, surface] of Object.entries(surfaces)) {
      expect({ token, surfaceName, ratio: contrastRatio(colors.text[token], surface) >= 4.5 }).toEqual({
        token,
        surfaceName,
        ratio: true,
      });
    }
  });

  it("keeps button labels readable on the primary and danger fills", () => {
    expect(contrastRatio(colors.text.inverse, colors.brand.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.text.inverse, colors.brand.red)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps character accents visible against a card (3:1 for graphics)", () => {
    for (const [key, accent] of Object.entries(colors.characters)) {
      expect({ key, ok: contrastRatio(accent, colors.surface.card) >= 3 }).toEqual({ key, ok: true });
    }
  });

  it("keeps disabled text distinguishable from its surface", () => {
    expect(contrastRatio(colors.text.disabled, colors.surface.muted)).toBeGreaterThanOrEqual(3);
  });
});
