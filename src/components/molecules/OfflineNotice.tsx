"use client";

import { useEffect, useState } from "react";
import { isBrowserOffline } from "@/lib/offline";

export function OfflineNotice() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(isBrowserOffline());
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (!offline) {
    return null;
  }

  return (
    <p
      className="mb-4 rounded-xl border border-lions-silver/40 bg-lions-panel px-3 py-2 text-center text-sm text-lions-silver"
      role="status"
    >
      You are offline. Your saved list stays on this device. Search needs the internet.
    </p>
  );
}
