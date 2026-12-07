"use client";

import { useCallback, useEffect, useState } from "react";
import {
  applyTheme,
  DEFAULT_THEME,
  readStoredTheme,
  writeStoredTheme,
  type ThemeId,
} from "@/lib/themes";

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);

  useEffect(() => {
    const stored = readStoredTheme(window.localStorage);
    applyTheme(stored);
    setThemeState(stored);
  }, []);

  const setTheme = useCallback((next: ThemeId) => {
    applyTheme(next);
    writeStoredTheme(window.localStorage, next);
    setThemeState(next);
  }, []);

  return { theme, setTheme };
}
