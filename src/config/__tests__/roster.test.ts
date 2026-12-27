import { MOBILE_V1_CHARACTER_KEYS, featureFlags, isCharacterAvailable, type MobileCharacterKey } from "../featureFlags";
import { availableCharacterDefinitions } from "../../features/characters/data/characters";

describe("Baraq Stitch student roster", () => {
  it("exposes all five companions", () => {
    expect([...MOBILE_V1_CHARACTER_KEYS]).toEqual(["kholasa", "fahes", "khota", "sada", "rasheed"]);
    expect(availableCharacterDefinitions.map((character) => character.key)).toEqual(["khota", "fahes", "kholasa", "rasheed", "sada"]);
  });

  it.each<[MobileCharacterKey, boolean]>([
    ["kholasa", true],
    ["khota", true],
    ["fahes", true],
    ["rasheed", true],
    ["sada", true],
  ])("availability of %s is %s", (key, expected) => {
    expect(isCharacterAvailable(key)).toBe(expected);
  });

  it("enables the Khulasa and Sada routes", () => {
    expect(featureFlags.kholasa).toBe(true);
    expect(featureFlags.sada).toBe(true);
  });

});
