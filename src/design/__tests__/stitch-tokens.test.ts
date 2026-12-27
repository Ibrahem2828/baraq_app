import { stitchTokens } from "../stitch-tokens";
import { contrastRatio } from "../../theme/contrast";

describe("staged Stitch design tokens", () => {
  it("preserves the approved base palette and character identities", () => {
    expect(stitchTokens.colors).toMatchObject({
      background: "#0B0E1A",
      onBackground: "#F4F2FB",
      surface: "#10152A",
      surfaceCard: "#141A2C",
      surfaceRaised: "#191F35",
      border: "#262C46",
      muted: "#ABB0C8",
      primary: "#F2B84E",
      onPrimary: "#0B0E1A",
      kholasa: "#E37DA0",
      fahes: "#6FB2E8",
      khota: "#E0725F",
      sada: "#A57AD1",
      rasheed: "#6BCB74",
    });
  });

  it("keeps sizing and timing values platform-neutral", () => {
    expect(stitchTokens.spacing).toEqual({
      xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48,
    });
    expect(stitchTokens.radius).toEqual({
      sm: 8, default: 12, md: 12, lg: 16, xl: 20, xxl: 24, full: 9999,
    });
    expect(stitchTokens.motionMs).toEqual({
      stateChange: 150, surfaceEnter: 250, surfaceExit: 150,
    });
    expect(stitchTokens.minimumTouchTarget).toBe(44);
  });

  it("keeps the intended primary text and button pairings readable", () => {
    const { colors } = stitchTokens;
    expect(contrastRatio(colors.onBackground, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.onBackground, colors.surfaceCard)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.muted, colors.surfaceCard)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.onPrimary, colors.primary)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps character accents readable on the intended dark card surfaces", () => {
    const { colors } = stitchTokens;
    const accents = [colors.kholasa, colors.fahes, colors.khota, colors.sada, colors.rasheed];
    const surfaces = [colors.surfaceCard, colors.surfaceRaised];
    for (const accent of accents) {
      for (const surface of surfaces) {
        expect(contrastRatio(accent, surface)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
