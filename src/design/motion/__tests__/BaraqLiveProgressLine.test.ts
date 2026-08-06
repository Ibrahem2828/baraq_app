import { useBaraqProgressState } from "../BaraqLiveProgressLine";

describe("Baraq live progress mapping", () => {
  it.each([
    ["created", "created"],
    ["queued", "queued"],
    ["submitted", "submitted"],
    ["processing", "processing"],
    ["validating", "validating"],
    ["completed", "completed"],
    ["failed", "failed"],
    ["canceled", "canceled"],
  ])("maps backend status %s without inventing a percentage", (status, expected) => {
    expect(useBaraqProgressState(status)).toBe(expected);
  });

  it("falls back safely for an unsupported backend status", () => {
    expect(useBaraqProgressState("unknown")).toBe("idle");
  });
});