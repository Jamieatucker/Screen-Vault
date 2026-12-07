"use client";

import { useEffect } from "react";
import { absoluteAppUrl, appBasePath } from "@/lib/asset-path";

export function useServiceWorker(): void {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    const swUrl = absoluteAppUrl("sw.js", window.location.origin, window.location.pathname);
    const scope = appBasePath(window.location.pathname);

    void navigator.serviceWorker.register(swUrl, { scope }).catch(() => {
      // Registration can fail on unsupported hosts; the app still works online.
    });
  }, []);
}
