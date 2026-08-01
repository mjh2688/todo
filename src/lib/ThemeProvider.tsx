"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type ThemeMode = "SYSTEM" | "LIGHT" | "DARK";

const STORAGE_KEY = "theme_mode";

type ThemeContextValue = {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  themeMode: "SYSTEM",
  setThemeMode: () => {},
});

function applyDarkClass(themeMode: ThemeMode) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = themeMode === "DARK" || (themeMode === "SYSTEM" && prefersDark);
  document.documentElement.classList.toggle("dark", isDark);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>("SYSTEM");

  useEffect(() => {
    // localStorage is only available client-side, so this can't be a useState initializer
    // (the component still renders once on the server during SSR).
    const stored = window.localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored) setThemeModeState(stored);
  }, []);

  useEffect(() => {
    applyDarkClass(themeMode);
    if (themeMode !== "SYSTEM") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => applyDarkClass(themeMode);
    media.addEventListener("change", onSystemChange);
    return () => media.removeEventListener("change", onSystemChange);
  }, [themeMode]);

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    window.localStorage.setItem(STORAGE_KEY, mode);
  };

  return (
    <ThemeContext.Provider value={{ themeMode, setThemeMode }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
