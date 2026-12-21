import { firstNameOf, greetingFor, resolveHomeMode } from "../homeState";

const ok = (count: number) => ({ isLoading: false, isError: false, count });
const loading = { isLoading: true, isError: false, count: undefined };
const failed = { isLoading: false, isError: true, count: undefined };

describe("resolveHomeMode", () => {
  it("is new only when both counts are known to be zero", () => {
    expect(resolveHomeMode(ok(0), ok(0))).toBe("new");
  });

  it("is returning when either list has content", () => {
    expect(resolveHomeMode(ok(1), ok(0))).toBe("returning");
    expect(resolveHomeMode(ok(0), ok(3))).toBe("returning");
  });

  it("never shows the first-use screen while loading", () => {
    expect(resolveHomeMode(loading, ok(0))).toBe("loading");
    expect(resolveHomeMode(ok(0), loading)).toBe("loading");
  });

  it("never treats a failed request as zero content", () => {
    expect(resolveHomeMode(failed, ok(0))).toBe("unknown");
    expect(resolveHomeMode(ok(0), failed)).toBe("unknown");
    expect(resolveHomeMode(failed, failed)).toBe("unknown");
  });
});

describe("greeting", () => {
  it("uses the first name only", () => {
    expect(firstNameOf("  سارة أحمد  ")).toBe("سارة");
    expect(greetingFor(firstNameOf("سارة أحمد"))).toBe("أهلًا سارة");
  });

  it("does not invent a placeholder name", () => {
    expect(firstNameOf(undefined)).toBe("");
    expect(firstNameOf("   ")).toBe("");
    expect(greetingFor("")).toBe("أهلًا بك");
  });
});
