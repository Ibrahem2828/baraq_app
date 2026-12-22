import { featureFlags, isCharacterAvailable, MOBILE_V1_CHARACTER_KEYS } from "../../config/featureFlags";

describe("V1 student scope", () => {
  it("exposes Khulasa and Khuta only", () => {
    expect([...MOBILE_V1_CHARACTER_KEYS].sort()).toEqual(["kholasa", "khota"]);
  });

  it("keeps the later assistants unavailable", () => {
    expect(isCharacterAvailable("fahes")).toBe(false);
    expect(isCharacterAvailable("rasheed")).toBe(false);
    expect(isCharacterAvailable("sada")).toBe(false);
  });

  it("gates every out-of-scope surface behind a flag that is off", () => {
    expect(featureFlags.fahes).toBe(false);
    expect(featureFlags.rasheed).toBe(false);
    expect(featureFlags.sada).toBe(false);
    expect(featureFlags.organizations).toBe(false);
  });

  it("keeps Khulasa on, since it owns a tab", () => {
    expect(featureFlags.kholasa).toBe(true);
  });
});
