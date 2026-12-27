import { featureFlags, isCharacterAvailable, MOBILE_V1_CHARACTER_KEYS } from "../../config/featureFlags";

describe("Stitch student roster", () => {
  it("exposes all five companions", () => {
    expect([...MOBILE_V1_CHARACTER_KEYS].sort()).toEqual(["fahes", "kholasa", "khota", "rasheed", "sada"]);
    for (const key of MOBILE_V1_CHARACTER_KEYS) expect(isCharacterAvailable(key)).toBe(true);
    expect(featureFlags.kholasa).toBe(true);
    expect(featureFlags.fahes).toBe(true);
    expect(featureFlags.rasheed).toBe(true);
    expect(featureFlags.sada).toBe(true);
  });
});
