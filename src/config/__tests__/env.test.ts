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

test.each(["https://api.baraqapp.com", "https://api.baraqapp.com.", "http://staging.example.test",
  "https://user@stage.example.test", "https://stage.example.test/?a=b"])("rejects unsafe staging origin %s", origin => {
  expect(() => normalizeApiBaseUrl(origin, "staging")).toThrow();
});
