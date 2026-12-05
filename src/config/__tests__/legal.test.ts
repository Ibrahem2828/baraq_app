import { isLegalConfigComplete, legalDisplayValue } from "../legal";

describe("legal configuration", () => {
  it("fails closed while owner values are missing", () => {
    expect(isLegalConfigComplete).toBe(false);
    expect(legalDisplayValue("")).toBe("غير مهيأ في هذه البيئة");
    expect(legalDisplayValue("[BLOCKED]")).toBe("غير مهيأ في هذه البيئة");
    expect(legalDisplayValue("https://example.invalid/policy")).toBe("غير مهيأ في هذه البيئة");
  });

  it("shows a supplied real value", () => {
    expect(legalDisplayValue("support@baraqapp.com")).toBe("support@baraqapp.com");
  });
});
