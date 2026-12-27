import { CHARACTERS } from "../../../config/constants";
  it("keeps the colour each character is known by", () => {
    expect(CHARACTERS.khota.colorKey).toBe("red");
    expect(CHARACTERS.fahes.colorKey).toBe("blue");
    expect(CHARACTERS.kholasa.colorKey).toBe("pink");
    expect(CHARACTERS.rasheed.colorKey).toBe("green");
    expect(CHARACTERS.sada.colorKey).toBe("purple");
  });