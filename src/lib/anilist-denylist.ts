import { isRecord } from "@/lib/http";

/** Fixture / denylist usernames (case-insensitive). Update when new bans are known. */
export const ANILIST_BANNED_USERNAMES: readonly string[] = ["__screenvault_banned__"];

/** Fixture / denylist AniList user ids. Update when new bans are known. */
export const ANILIST_BANNED_USER_IDS: readonly number[] = [-1];

export const ANILIST_DENYLIST_URL = "./anilist-denylist.json";

export interface AnilistJsonUserRef {
  id: number | null;
  name: string | null;
}

export interface AnilistDenylist {
  usernames: readonly string[];
  userIds: readonly number[];
}

function normalizeUsername(name: string): string {
  return name.trim().toLowerCase();
}

export function mergeAnilistDenylists(...lists: AnilistDenylist[]): AnilistDenylist {
  const usernames = new Set<string>();
  const userIds = new Set<number>();
  for (const list of lists) {
    for (const name of list.usernames) {
      usernames.add(normalizeUsername(name));
    }
    for (const id of list.userIds) {
      if (Number.isFinite(id)) {
        userIds.add(id);
      }
    }
  }
  return { usernames: [...usernames], userIds: [...userIds] };
}

export function localAnilistDenylist(): AnilistDenylist {
  return {
    usernames: ANILIST_BANNED_USERNAMES,
    userIds: ANILIST_BANNED_USER_IDS,
  };
}

export function isAnilistAccountBannedAgainst(
  user: AnilistJsonUserRef,
  denylist: AnilistDenylist,
): boolean {
  if (user.id !== null && denylist.userIds.includes(user.id)) {
    return true;
  }
  if (user.name !== null) {
    const normalized = normalizeUsername(user.name);
    return denylist.usernames.some((banned) => normalizeUsername(banned) === normalized);
  }
  return false;
}

function parseDenylistPayload(payload: unknown): AnilistDenylist | null {
  if (!isRecord(payload)) {
    return null;
  }
  const usernames = Array.isArray(payload.usernames)
    ? payload.usernames.filter((name): name is string => typeof name === "string")
    : [];
  const userIds = Array.isArray(payload.userIds)
    ? payload.userIds.filter((id): id is number => typeof id === "number" && Number.isFinite(id))
    : [];
  return { usernames, userIds };
}

/**
 * When online, merge a same-origin remote denylist with the local constants.
 * Offline or on fetch failure, returns the local denylist only (S2).
 */
export async function loadMergedAnilistDenylist(options?: {
  online?: boolean;
  fetchImpl?: typeof fetch;
  url?: string;
}): Promise<AnilistDenylist> {
  const local = localAnilistDenylist();
  const online = options?.online ?? (typeof navigator === "undefined" ? false : navigator.onLine);
  if (!online) {
    return local;
  }

  const fetchImpl = options?.fetchImpl ?? fetch;
  const url = options?.url ?? ANILIST_DENYLIST_URL;

  try {
    const response = await fetchImpl(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      return local;
    }
    const remote = parseDenylistPayload(await response.json());
    if (!remote) {
      return local;
    }
    return mergeAnilistDenylists(local, remote);
  } catch {
    return local;
  }
}
