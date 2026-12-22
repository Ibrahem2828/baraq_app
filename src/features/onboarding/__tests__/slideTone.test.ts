import { CHARACTERS } from "../../../config/constants";
import { onboardingSlides } from "../data/onboardingSlides";

// Every character owns exactly one colour. A slide that states its own colour
// can drift from the character it introduces, which is how the kholasa slide
// came to wear sada's purple, so no slide may state one.
describe("onboarding slide colour", () => {
  it("takes its colour from the character it introduces", () => {
    for (const slide of onboardingSlides) {
      expect(CHARACTERS[slide.characterKey].colorKey).toBeTruthy();
      expect(slide).not.toHaveProperty("tone");
    }
  });

  it("keeps the colour each character is known by", () => {
    expect(CHARACTERS.khota.colorKey).toBe("red");
    expect(CHARACTERS.fahes.colorKey).toBe("blue");
    expect(CHARACTERS.kholasa.colorKey).toBe("pink");
    expect(CHARACTERS.rasheed.colorKey).toBe("green");
    expect(CHARACTERS.sada.colorKey).toBe("purple");
  });
});
