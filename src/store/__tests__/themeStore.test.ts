import { migrateThemeState } from "../themeStore";
import { resolveThemeMode } from "../../hooks/useAppTheme";

describe("theme preference", () => {
  it("follows the device when the preference is system", () => {
    expect(resolveThemeMode("system", "dark")).toBe("dark");
    expect(resolveThemeMode("system", "light")).toBe("light");
    expect(resolveThemeMode("system", null)).toBe("light");
    expect(resolveThemeMode("system", "unspecified")).toBe("light");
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

  it("falls back to following the device when v0 data is unusable", () => {
    expect(migrateThemeState({ mode: "purple" }, 0)).toEqual({ preference: "system", motionEnabled: true });
    expect(migrateThemeState(undefined, 0)).toEqual({ preference: "system", motionEnabled: true });
  });

  it("passes current-version data through unchanged", () => {
    const state = { preference: "light", motionEnabled: true };
    expect(migrateThemeState(state, 1)).toEqual(state);
  });
});
