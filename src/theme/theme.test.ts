import { afterEach, describe, expect, it } from "vitest";
import {
  getThemePreference,
  recolorThemeCss,
  resolveThemeMode,
  setThemePreference,
  THEME_STORAGE_KEY,
} from "./theme";

afterEach(() => localStorage.removeItem(THEME_STORAGE_KEY));

describe("theme preference", () => {
  it("defaults to system and remembers the choice", () => {
    expect(getThemePreference()).toBe("system");
    setThemePreference("dark");
    expect(getThemePreference()).toBe("dark");
    localStorage.setItem(THEME_STORAGE_KEY, "neon");
    expect(getThemePreference()).toBe("system");
  });

  it("resolves explicit modes directly", () => {
    expect(resolveThemeMode("light")).toBe("light");
    expect(resolveThemeMode("dark")).toBe("dark");
    expect(["light", "dark"]).toContain(resolveThemeMode("system"));
  });
});

describe("recolorThemeCss", () => {
  it("swaps the teal palette for the petrol accent", () => {
    const css = ".a{color:#14B8A6;box-shadow:0 0 0 1px rgba(20, 184, 166, 0.5)}";
    expect(recolorThemeCss(css, "light")).toBe(
      ".a{color:#0e7580;box-shadow:0 0 0 1px rgba(14, 117, 128, 0.5)}",
    );
    expect(recolorThemeCss(".b{color:#2dd4bf}", "dark")).toBe(".b{color:#3fb3bc}");
  });
});
