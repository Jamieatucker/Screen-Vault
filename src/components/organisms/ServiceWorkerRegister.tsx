"use client";

import { UpdateAvailableBanner } from "@/components/molecules/UpdateAvailableBanner";
import { useServiceWorker } from "@/hooks/useServiceWorker";

export function ServiceWorkerRegister() {
  const { updateReady, applyUpdate } = useServiceWorker();
  if (!updateReady) {
    return null;
  }
  return <UpdateAvailableBanner onRefresh={applyUpdate} />;
}
