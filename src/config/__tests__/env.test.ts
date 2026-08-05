import { normalizeApiBaseUrl } from "../env";

describe("normalizeApiBaseUrl", () => {
  it("normalizes a trailing API version without duplicating it", () => {
    expect(normalizeApiBaseUrl("https://api.example.test/api/v1/", "production")).toBe("https://api.example.test");
  });

  it("rejects cleartext production traffic", () => {
    expect(() => normalizeApiBaseUrl("http://api.example.test", "production")).toThrow("HTTPS");
  });

  it("rejects localhost production traffic", () => {
    expect(() => normalizeApiBaseUrl("https://localhost:8000", "production")).toThrow("not allowed");
  });
});