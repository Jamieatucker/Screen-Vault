import { STORAGE_KEY } from "@/lib/constants";
import { emptyState, parseScreenVaultState } from "@/lib/schema";
import { readState, writeState } from "@/lib/storage";
import { canOverwriteVault } from "@/lib/vault-guard";
import type { ScreenVaultState } from "@/types/media";

const DB_NAME = "watchscroll";
const DB_VERSION = 1;
const STORE_NAME = "kv";
const STATE_KEY = "state";

function hasIndexedDb(): boolean {
  return typeof indexedDB !== "undefined";
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB open failed"));
  });
}

function idbGet(db: IDBDatabase): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).get(STATE_KEY);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB read failed"));
  });
}

function idbSet(db: IDBDatabase, value: ScreenVaultState): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(value, STATE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("IndexedDB write failed"));
  });
}

export async function loadPersistedState(
  storage: Pick<Storage, "getItem" | "setItem"> | null,
): Promise<ScreenVaultState> {
  const legacy = readState(storage);

  if (!hasIndexedDb()) {
    return legacy;
  }

  try {
    const db = await openDb();
    const raw = await idbGet(db);
    const chosen = choosePersistedState(raw, legacy);
    if (raw === undefined || (chosen.entries.length > 0 && parseScreenVaultState(raw).entries.length === 0)) {
      if (chosen.entries.length > 0) {
        await idbSet(db, chosen);
      }
    }
    db.close();
    return chosen;
  } catch {
    return legacy.entries.length > 0 ? legacy : emptyState();
  }
}

export async function savePersistedState(
  storage: Pick<Storage, "getItem" | "setItem"> | null,
  state: ScreenVaultState,
  options: { allowEmpty?: boolean; knownExisting?: ScreenVaultState } = {},
): Promise<void> {
  await enqueuePersist(async () => {
    // Hot path: callers that already hold the in-memory vault skip a full IDB/localStorage
    // re-parse on every progress tap. pagehide flush still passes knownExisting.
    const existing =
      options.knownExisting !== undefined
        ? options.knownExisting
        : await loadPersistedState(storage);
    if (!canOverwriteVault(existing, state, options.allowEmpty === true)) {
      return;
    }
    writeState(storage, state);

    if (!hasIndexedDb()) {
      return;
    }

    try {
      const db = await openDb();
      await idbSet(db, state);
      db.close();
    } catch {
      // localStorage already holds a backup copy.
    }
  });
}

export function choosePersistedState(idbValue: unknown, legacy: ScreenVaultState): ScreenVaultState {
  if (idbValue === undefined) {
    return legacy;
  }
  const parsed = parseScreenVaultState(idbValue);
  if (parsed.entries.length === 0 && legacy.entries.length > 0) {
    return legacy;
  }
  return parsed;
}

let writeQueue: Promise<void> = Promise.resolve();

export function enqueuePersist(task: () => Promise<void>): Promise<void> {
  writeQueue = writeQueue.then(task, task);
  return writeQueue;
}

export function legacyStorageKey(): string {
  return STORAGE_KEY;
}
