"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_VIEW_PREFS,
  readViewPrefs,
  writeViewPrefs,
  type ListView,
  type ViewPrefs,
} from "@/lib/view-prefs";
import type { PageSize } from "@/lib/pagination";

export function useViewPrefs() {
  const [prefs, setPrefs] = useState<ViewPrefs>(DEFAULT_VIEW_PREFS);

  useEffect(() => {
    setPrefs(readViewPrefs(window.localStorage));
  }, []);

  const persist = useCallback((next: ViewPrefs) => {
    setPrefs(next);
    writeViewPrefs(window.localStorage, next);
  }, []);

  const setSearchView = useCallback(
    (searchView: ListView) => {
      persist({ ...prefs, searchView });
    },
    [persist, prefs],
  );

  const setShelfView = useCallback(
    (shelfView: ListView) => {
      persist({ ...prefs, shelfView });
    },
    [persist, prefs],
  );

  const setPageSize = useCallback(
    (pageSize: PageSize) => {
      persist({ ...prefs, pageSize });
    },
    [persist, prefs],
  );

  return { prefs, setSearchView, setShelfView, setPageSize };
}
