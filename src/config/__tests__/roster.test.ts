import { MOBILE_V1_CHARACTER_KEYS, featureFlags, isCharacterAvailable, type MobileCharacterKey } from "../featureFlags";
import { availableCharacterDefinitions } from "../../features/characters/data/characters";
import { onboardingSlides } from "../../features/onboarding/data/onboardingSlides";

describe("Baraq V1 student roster", () => {
  it("exposes only Khulasa and Khuta", () => {
    expect([...MOBILE_V1_CHARACTER_KEYS]).toEqual(["kholasa", "khota"]);
    expect(availableCharacterDefinitions.map((character) => character.key)).toEqual(["khota", "kholasa"]);
  });

  it.each<[MobileCharacterKey, boolean]>([
    ["kholasa", true],
    ["khota", true],
    ["fahes", false],
    ["rasheed", false],
    ["sada", false],
  ])("availability of %s is %s", (key, expected) => {
    expect(isCharacterAvailable(key)).toBe(expected);
  });

  it("enables the Khulasa routes and keeps Sada disabled", () => {
    expect(featureFlags.kholasa).toBe(true);
    expect(featureFlags.sada).toBe(false);
  });

  it("only advertises available assistants during onboarding", () => {
    expect(onboardingSlides.length).toBeGreaterThan(0);
    for (const slide of onboardingSlides) {
      expect(isCharacterAvailable(slide.characterKey)).toBe(true);
    }
  });
});
