import { bytesToMegabytes, formatLimit, formatMegabytes, formatUsage } from "../usageFormat";

describe("usage formatting", () => {
  it("writes storage in Arabic units", () => {
    expect(formatMegabytes(12.44)).toBe("12.4 ميغابايت");
    expect(formatMegabytes(500)).toBe("500 ميغابايت");
    expect(formatMegabytes(0)).toBe("0 ميغابايت");
  });

  it("converts bytes to megabytes", () => {
    expect(bytesToMegabytes(5 * 1024 * 1024)).toBe(5);
  });

  it("puts usage and limit in a bidi-safe order", () => {
    expect(formatUsage(7, 15)).toBe("7 من 15");
    expect(formatUsage("12.4 ميغابايت", "500 ميغابايت")).toBe("12.4 ميغابايت من 500 ميغابايت");
  });

  it("adds the unit to size limits only, and never prints an empty value", () => {
    expect(formatLimit("max_storage_mb", 500)).toBe("500 ميغابايت");
    expect(formatLimit("max_sources", 100)).toBe("100");
    expect(formatLimit("max_sources", null)).toBe("غير محدد");
  });
});
