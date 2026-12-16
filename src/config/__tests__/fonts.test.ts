import { FONT_ASSETS, FONT_FAMILIES } from "../fonts";

describe("bundled fonts", () => {
  it("registers one font file for every weight family", () => {
    for (const key of ["regular", "medium", "semiBold", "bold"] as const) {
      expect(FONT_ASSETS[FONT_FAMILIES[key]]).toBeDefined();
    }
  });

  it("uses a distinct family name per weight so Android never has to synthesise one", () => {
    const names = [FONT_FAMILIES.regular, FONT_FAMILIES.medium, FONT_FAMILIES.semiBold, FONT_FAMILIES.bold];
    expect(new Set(names).size).toBe(4);
  });
});
