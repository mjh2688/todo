"use client";

import { useTheme, type ThemeMode } from "@/lib/ThemeProvider";

const nextMode: Record<ThemeMode, ThemeMode> = {
  SYSTEM: "LIGHT",
  LIGHT: "DARK",
  DARK: "SYSTEM",
};

const label: Record<ThemeMode, string> = {
  SYSTEM: "시스템",
  LIGHT: "라이트",
  DARK: "다크",
};

export function ThemeToggle() {
  const { themeMode, setThemeMode } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setThemeMode(nextMode[themeMode])}
      className="rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm shrink-0"
      title={`테마: ${label[themeMode]} (클릭하면 전환)`}
    >
      테마: {label[themeMode]}
    </button>
  );
}
