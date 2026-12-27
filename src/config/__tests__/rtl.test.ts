jest.mock("expo-secure-store", () => ({}));
jest.mock("expo-updates", () => ({ reloadAsync: jest.fn() }));
const mockI18n = { isRTL: true };
jest.mock("react-native", () => ({ I18nManager: mockI18n }));

describe("direction helpers are logical (F-02)", () => {
  const load = (rtl: boolean) => {
    mockI18n.isRTL = rtl;
    let mod: typeof import("../rtl") | undefined;
    jest.isolateModules(() => {
      mod = jest.requireActual("../rtl") as typeof import("../rtl");
    });
    return mod as typeof import("../rtl");
  };

  it.each([true, false])("returns the same layout values with isRTL=%s", (rtl) => {
    const h = load(rtl);
    expect(h.getDirectionalRow()).toBe("row");
    expect(h.getDirectionalJustify()).toBe("flex-start");
    expect(h.getDirectionalJustify(true)).toBe("flex-end");
    expect(h.getDirectionalAlignSelf()).toBe("flex-start");
    expect(h.getDirectionalAlignSelf(true)).toBe("flex-end");
    expect(h.getTextAlign()).toBe("auto");
    expect(h.getLogicalEdge(8, 16)).toEqual({ paddingStart: 8, paddingEnd: 16 });
    expect(h.getDirectionalBorderRadius(4, 12)).toEqual({
      borderTopStartRadius: 4,
      borderBottomStartRadius: 4,
      borderTopEndRadius: 12,
      borderBottomEndRadius: 12,
    });
  });

  it("never emits a physical row reversal or physical edges", () => {
    const h = load(true);
    expect(JSON.stringify([h.getDirectionalRow(), h.getLogicalEdge(1, 2), h.getDirectionalBorderRadius(1, 2)])).not.toMatch(
      /reverse|Left|Right/,
    );
  });

  it("keeps explicit physical alignment for LTR-only fields and the writing direction", () => {
    expect(load(true).getTextAlign("left")).toBe("left");
    expect(load(true).getWritingDirection()).toBe("rtl");
    expect(load(false).getWritingDirection()).toBe("ltr");
  });

  it("reads native direction dynamically instead of caching it at import", () => {
    const h = load(true);
    expect(h.getIsRTL()).toBe(true);
    mockI18n.isRTL = false;
    expect(h.getIsRTL()).toBe(false);
    expect(h.getWritingDirection()).toBe("ltr");
  });
});
