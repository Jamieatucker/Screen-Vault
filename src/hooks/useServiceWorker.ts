"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { absoluteAppUrl, appBasePath } from "@/lib/asset-path";

export function useServiceWorker(): {
  updateReady: boolean;
  applyUpdate: () => void;
} {
  const [updateReady, setUpdateReady] = useState(false);
  const waitingWorkerRef = useRef<ServiceWorker | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    const swUrl = absoluteAppUrl("sw.js", window.location.origin, window.location.pathname);
    const scope = appBasePath(window.location.pathname);
    let cancelled = false;

    const trackWaiting = (worker: ServiceWorker | null) => {
      if (!worker || cancelled) {
        return;
      }
      waitingWorkerRef.current = worker;
      setUpdateReady(true);
    };

    void navigator.serviceWorker
      .register(swUrl, { scope })
      .then((registration) => {
        if (cancelled) {
          return;
        }
        if (registration.waiting && navigator.serviceWorker.controller) {
          trackWaiting(registration.waiting);
        }
        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) {
            return;
          }
          installing.addEventListener("statechange", () => {
            if (
              installing.state === "installed" &&
              navigator.serviceWorker.controller &&
              !cancelled
            ) {
              trackWaiting(installing);
            }
          });
        });
      })
      .catch(() => {
        // Registration can fail on unsupported hosts; the app still works online.
      });

    const onControllerChange = () => {
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    };
  }, []);

  const applyUpdate = useCallback(() => {
    const waiting = waitingWorkerRef.current;
    if (!waiting) {
      window.location.reload();
      return;
    }
    waiting.postMessage({ type: "SKIP_WAITING" });
  }, []);

  return { updateReady, applyUpdate };
}
