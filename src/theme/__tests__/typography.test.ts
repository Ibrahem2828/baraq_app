import { textVariants } from "../typography";

describe("typography", () => {
  it("never applies letter spacing, which would break Arabic letter joining", () => {
    for (const [name, variant] of Object.entries(textVariants)) {
      expect({ name, spacing: variant.letterSpacing }).toEqual({ name, spacing: 0 });
    }
  });

  it("gives every variant enough line height for Arabic diacritics (at least 1.3x the font size)", () => {
    for (const [name, variant] of Object.entries(textVariants)) {
      expect({ name, ok: variant.lineHeight >= variant.fontSize * 1.3 }).toEqual({ name, ok: true });
    }
  });
});
