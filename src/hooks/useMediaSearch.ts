"use client";

import { useEffect, useState } from "react";
import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import { isBrowserOffline, OFFLINE_SEARCH_MESSAGE } from "@/lib/offline";
import { searchCatalog } from "@/lib/search";
import type { MediaItem, MediaType } from "@/types/media";

export function useMediaSearch(mediaType: MediaType, query: string) {
  const [results, setResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const sync = () => setOnline(!isBrowserOffline());
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    // Keep prior results visible while the user is still typing; only flip loading
    // after the debounce so the list does not flash empty on every keystroke.
    const handle = window.setTimeout(() => {
      if (cancelled) {
        return;
      }
      setLoading(true);
      if (isBrowserOffline() || !online) {
        setResults([]);
        setError(OFFLINE_SEARCH_MESSAGE);
        setLoading(false);
        return;
      }
      void searchCatalog(mediaType, trimmed)
        .then((result) => {
          if (cancelled) {
            return;
          }
          if (!result.ok) {
            setResults([]);
            setError(result.error);
          } else {
            setResults(result.data);
            setError(null);
          }
          setLoading(false);
        })
        .catch(() => {
          if (cancelled) {
            return;
          }
          setResults([]);
          setError("The catalog could not be reached from the browser");
          setLoading(false);
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [mediaType, query, online]);

  return { results, loading, error };
}
