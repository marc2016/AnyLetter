import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import {
  applyThemeMode,
  getThemePreference,
  resolveThemeMode,
  setThemePreference,
  ThemeMode,
  ThemePreference,
} from "./theme";

interface ThemeContextValue {
  preference: ThemePreference;
  mode: ThemeMode;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(() => getThemePreference());
  const [mode, setMode] = useState<ThemeMode>(() => resolveThemeMode(preference));

  useEffect(() => {
    setMode(resolveThemeMode(preference));
    if (preference !== "system" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setMode(query.matches ? "dark" : "light");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [preference]);

  useEffect(() => {
    void applyThemeMode(mode).catch((error) => console.error("Theme could not be loaded", error));
  }, [mode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      mode,
      setPreference: (next) => {
        setThemePreference(next);
        setPreferenceState(next);
      },
    }),
    [preference, mode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
