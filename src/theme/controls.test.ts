import { appThemes } from "./themes";
import { controls, progressFraction, readableInk, contrastRatio } from "./controls";

test("touch targets and numeric progress", () => {
  expect(Math.min(...Object.values(controls.buttonHeight))).toBeGreaterThanOrEqual(48);
  expect([NaN, Infinity, -1, 0, 0.5, 1, 2].map(progressFraction)).toEqual([null, null, 0, 0, 0.5, 1, 1]);
  expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21);
});

for (const { mode, colors } of Object.values(appThemes)) {
  test(mode + " readable controls", () => {
    for (const bg of [colors.surface.card, colors.surface.muted, ...Object.values(colors.brand)]) {
      expect(contrastRatio(readableInk(colors.text.inverse, bg, colors.text.primary), bg)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio(controls.errorInk[mode], colors.surface.card)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.brand.primary, colors.surface.muted)).toBeGreaterThanOrEqual(3);
  });
}
