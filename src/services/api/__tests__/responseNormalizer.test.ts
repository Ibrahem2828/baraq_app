import { isEnvelopeResponse, isPaginatedResponse, unwrapEnvelope } from "../responseNormalizer";

describe("response normalizers", () => {
  it("recognizes complete pagination only", () => {
    expect(isPaginatedResponse({ count: 1, results: [1], next: null, previous: null })).toBe(true);
    expect(isPaginatedResponse(null)).toBe(false);
    expect(isPaginatedResponse({ count: "1", results: [], next: null, previous: null })).toBe(false);
    expect(isPaginatedResponse({ count: 1, results: "bad", next: null, previous: null })).toBe(false);
  });

  it("recognizes and unwraps envelopes", () => {
    const envelope = { success: true, data: { id: 1 } };
    expect(isEnvelopeResponse(envelope)).toBe(true);
    expect(isEnvelopeResponse({ success: "yes", data: 1 })).toBe(false);
    expect(isEnvelopeResponse("nope")).toBe(false);
    expect(unwrapEnvelope(envelope)).toEqual({ id: 1 });
    expect(unwrapEnvelope({ id: 2 })).toEqual({ id: 2 });
  });
});
