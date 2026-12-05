import { appThemes } from "../themes";
import { buildColorTokens, isThemeColorPath, resolveColor, withOpacity } from "../colors";

describe("color utilities", () => {
  it("resolves theme tokens and preserves literal colors", () => {
    expect(buildColorTokens(appThemes.dark.colors)["surface.background"]).toBe(appThemes.dark.colors.surface.background);
    expect(isThemeColorPath("brand.primary")).toBe(true);
    expect(isThemeColorPath("#fff")).toBe(false);
    expect(resolveColor("brand.primary", appThemes.fire.colors)).toBe(appThemes.fire.colors.brand.primary);
    expect(resolveColor("rgba(0,0,0,0.5)")).toBe("rgba(0,0,0,0.5)");
  });

  it("clamps opacity and emits an eight-digit hex color", () => {
    expect(withOpacity("#000000", -1)).toBe("#00000000");
    expect(withOpacity("#000000", 50)).toBe("#00000080");
    expect(withOpacity("#000000", 101)).toBe("#000000ff");
  });
});
