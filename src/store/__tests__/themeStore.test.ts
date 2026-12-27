import { migrateThemeState, useThemeStore } from "../themeStore";
import { resolveThemeMode } from "../../hooks/useAppTheme";
import { appThemes } from "../../theme/themes";

describe("theme preference", () => {
  it("follows the device when the preference is system", () => {
    expect(resolveThemeMode("system", "dark")).toBe("dark");
    expect(resolveThemeMode("system", "light")).toBe("light");
    expect(resolveThemeMode("system", null)).toBe("dark");
    expect(resolveThemeMode("system", "unspecified")).toBe("dark");
  });

  it("never lets the device override an explicit choice", () => {
    expect(resolveThemeMode("light", "dark")).toBe("light");
    expect(resolveThemeMode("dark", "light")).toBe("dark");
    expect(resolveThemeMode("fire", "dark")).toBe("fire");
  });

  it("keeps a stored v0 theme as an explicit preference", () => {
    expect(migrateThemeState({ mode: "fire", motionEnabled: false }, 0)).toEqual({
      preference: "fire",
      motionEnabled: false,
    });
    expect(migrateThemeState({ mode: "dark" }, 0)).toEqual({ preference: "dark", motionEnabled: true });
  });

  it("defaults to Stitch dark on a light device and when v0 data is unusable", () => {
    expect(useThemeStore.getState().preference).toBe("dark");
    expect(resolveThemeMode(useThemeStore.getState().preference, "light")).toBe("dark");
    expect(appThemes.dark.colors.surface.background.toLowerCase()).toBe("#0b0e1a");
    expect(migrateThemeState({ mode: "purple" }, 0)).toEqual({ preference: "dark", motionEnabled: true });
    expect(migrateThemeState(undefined, 0)).toEqual({ preference: "dark", motionEnabled: true });
  });

  it("passes current-version data through unchanged", () => {
    const state = { preference: "light", motionEnabled: true };
    expect(migrateThemeState(state, 1)).toEqual(state);
  });
});
