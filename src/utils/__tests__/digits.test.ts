import { isValidApiDate } from "../dates";
import { normalizeDigits } from "../digits";

describe("normalizeDigits", () => {
  it("turns Arabic-Indic and Persian digits into ASCII", () => {
    expect(normalizeDigits("٢٠٢٦-١٢-٢٠")).toBe("2026-12-20");
    expect(normalizeDigits("۲۰۲۶-۱۲-۲۰")).toBe("2026-12-20");
  });

  it("leaves ASCII digits and other text alone", () => {
    expect(normalizeDigits("2026-12-20 مساءً")).toBe("2026-12-20 مساءً");
  });

  it("makes a date typed on an Arabic keyboard pass the date check", () => {
    expect(isValidApiDate("٢٠٢٦-١٢-٢٠")).toBe(false);
    expect(isValidApiDate(normalizeDigits("٢٠٢٦-١٢-٢٠"))).toBe(true);
  });
});
