export const OFFLINE_SEARCH_MESSAGE =
  "Search needs the internet. Your saved list is still on this device.";

export const OFFLINE_IMPORT_MESSAGE =
  "AniList import needs the internet. Titles already saved on this device stay available.";

export function isBrowserOffline(online: boolean | undefined = typeof navigator === "undefined" ? true : navigator.onLine): boolean {
  return online === false;
}

export async function requestPersistentStorage(
  storage: Pick<StorageManager, "persist" | "persisted"> | null | undefined = typeof navigator === "undefined"
    ? null
    : navigator.storage,
): Promise<boolean> {
  if (!storage?.persist) {
    return false;
  }
  try {
    if (storage.persisted && (await storage.persisted())) {
      return true;
    }
    return await storage.persist();
  } catch {
    return false;
  }
}

export async function readPersistentStorage(
  storage: Pick<StorageManager, "persisted"> | null | undefined = typeof navigator === "undefined"
    ? null
    : navigator.storage,
): Promise<boolean> {
  if (!storage?.persisted) {
    return false;
  }
  try {
    return await storage.persisted();
  } catch {
    return false;
  }
}
