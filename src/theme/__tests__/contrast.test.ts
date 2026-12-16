import { contrastRatio, ensureContrast, mixColors, readableTextOn, relativeLuminance } from "../contrast";

describe("contrast helpers", () => {
  it("matches the published WCAG ratios for black and white", () => {
    expect(relativeLuminance("#FFFFFF")).toBeCloseTo(1, 5);
    expect(relativeLuminance("#000000")).toBeCloseTo(0, 5);
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
    expect(contrastRatio("#777777", "#FFFFFF")).toBeCloseTo(4.48, 1);
  });

  it("accepts short hex and ignores an alpha channel", () => {
    expect(contrastRatio("#FFF", "#000")).toBeCloseTo(21, 1);
    expect(contrastRatio("#000000FF", "#FFFFFF")).toBeCloseTo(21, 1);
  });

  it("rejects values that are not hex colours", () => {
    expect(() => contrastRatio("rgb(0,0,0)", "#FFFFFF")).toThrow("Unsupported colour value");
  });

  it("mixes colours linearly", () => {
    expect(mixColors("#000000", "#FFFFFF", 0)).toBe("#000000");
    expect(mixColors("#000000", "#FFFFFF", 1)).toBe("#FFFFFF");
    expect(mixColors("#000000", "#FFFFFF", 0.5)).toBe("#808080");
  });

  it("leaves a readable colour untouched", () => {
    expect(ensureContrast("#17233B", "#FFFFFF")).toBe("#17233B");
  });

  it("darkens a pale accent on a light chip until it reaches the minimum", () => {
    const fixed = ensureContrast("#E2A72E", "#FEF3C7", 4.5);
    expect(fixed).not.toBe("#E2A72E");
    expect(contrastRatio(fixed, "#FEF3C7")).toBeGreaterThanOrEqual(4.5);
  });

  it("lightens a dark accent on a dark chip", () => {
    const fixed = ensureContrast("#1B3A6B", "#0B1220", 4.5);
    expect(contrastRatio(fixed, "#0B1220")).toBeGreaterThanOrEqual(4.5);
  });

  it("picks the more readable text colour for a solid fill", () => {
    expect(readableTextOn("#17233B")).toBe("#FFFFFF");
    expect(readableTextOn("#F1C75C")).toBe("#0B1220");
  });
});
