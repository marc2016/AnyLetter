export type ThemePreference = "light" | "dark" | "system";
export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "app.theme";
const THEME_STYLE_ID = "app-theme-css";

export function getThemePreference(): ThemePreference {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    if (value === "light" || value === "dark" || value === "system") return value;
  } catch {
    // Storage unavailable: fall through to the default.
  }
  return "system";
}

export function setThemePreference(preference: ThemePreference): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Ignore: the choice then only lasts for this session.
  }
}

export function systemPrefersDark(): boolean {
  return typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function resolveThemeMode(preference: ThemePreference): ThemeMode {
  if (preference === "system") return systemPrefersDark() ? "dark" : "light";
  return preference;
}

/**
 * PrimeReact's Lara teal themes, recoloured to the AnyLetter petrol accent.
 * The themes bake their palette into each rule, so the colours are swapped in the CSS text.
 */
const RECOLOR: Record<ThemeMode, [RegExp, string][]> = {
  light: [
    [/#14b8a6/gi, "#0e7580"],
    [/#0d9488/gi, "#0b6670"],
    [/#0f766e/gi, "#095760"],
    [/#99f6e4/gi, "#b5dde1"],
    [/rgba\(20, 184, 166,/g, "rgba(14, 117, 128,"],
  ],
  dark: [
    [/#2dd4bf/gi, "#3fb3bc"],
    [/#5eead4/gi, "#62c4cc"],
    [/#99f6e4/gi, "#8fd3d9"],
    [/#14b8a6/gi, "#2f9da6"],
    [/rgba\(45, 212, 191,/g, "rgba(63, 179, 188,"],
    // Neutral greys instead of Lara's blue-tinted dark surfaces.
    [/#111827/gi, "#12171b"],
    [/#1f2937/gi, "#1b2228"],
    [/#374151/gi, "#2c353c"],
    [/#424b57/gi, "#3a444c"],
    [/#030712/gi, "#0b1e21"],
  ],
};

export function recolorThemeCss(css: string, mode: ThemeMode): string {
  return RECOLOR[mode].reduce((acc, [pattern, color]) => acc.replace(pattern, color), css);
}

async function loadThemeCss(mode: ThemeMode): Promise<string> {
  const module =
    mode === "dark"
      ? await import("primereact/resources/themes/lara-dark-teal/theme.css?inline")
      : await import("primereact/resources/themes/lara-light-teal/theme.css?inline");
  return typeof module.default === "string" ? module.default : "";
}

let requested: ThemeMode | null = null;

/** Load the PrimeReact theme for `mode` and mark the document so app styles follow. */
export async function applyThemeMode(mode: ThemeMode): Promise<void> {
  requested = mode;
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.style.colorScheme = mode;

  const css = recolorThemeCss(await loadThemeCss(mode), mode);
  if (requested !== mode) return;

  let style = document.getElementById(THEME_STYLE_ID) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement("style");
    style.id = THEME_STYLE_ID;
    // First in <head>, so app styles with the same specificity win.
    document.head.prepend(style);
  }
  style.textContent = css;
}
