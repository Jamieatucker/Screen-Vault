"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_VIEW_PREFS,
  readViewPrefs,
  writeViewPrefs,
  type ViewPrefs,
} from "@/lib/view-prefs";
import type { PageSize } from "@/lib/pagination";
import type { ShelfOpenState } from "@/lib/shelf-open";
import type { MediaType } from "@/types/media";

export function useViewPrefs() {
  const [prefs, setPrefs] = useState<ViewPrefs>(DEFAULT_VIEW_PREFS);
  const [prefsReady, setPrefsReady] = useState(false);

  useEffect(() => {
    setPrefs(readViewPrefs(window.localStorage));
    setPrefsReady(true);
  }, []);

  const persist = useCallback((next: ViewPrefs) => {
    setPrefs(next);
    writeViewPrefs(window.localStorage, next);
  }, []);

  const setPageSize = useCallback(
    (pageSize: PageSize) => {
      persist({ ...prefs, pageSize });
    },
    [persist, prefs],
  );

  const setOpenShelvesForType = useCallback(
    (mediaType: MediaType, openShelves: ShelfOpenState) => {
      persist({
        ...prefs,
        openShelvesByType: { ...prefs.openShelvesByType, [mediaType]: openShelves },
      });
    },
    [persist, prefs],
  );

  return { prefs, prefsReady, setPageSize, setOpenShelvesForType };
}
