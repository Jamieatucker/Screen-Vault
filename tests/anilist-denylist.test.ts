import { describe, expect, it, vi } from "vitest";
import {
  ANILIST_BANNED_USERNAMES,
  isAnilistAccountBannedAgainst,
  loadMergedAnilistDenylist,
  localAnilistDenylist,
  mergeAnilistDenylists,
} from "@/lib/anilist-denylist";

describe("AniList denylist merge (S2)", () => {
  it("keeps local bans when offline or when remote fetch fails", async () => {
    const offline = await loadMergedAnilistDenylist({ online: false });
    expect(offline.usernames).toEqual([...ANILIST_BANNED_USERNAMES]);

    const failingFetch = vi.fn(async () => {
      throw new Error("network");
    });
    const fallback = await loadMergedAnilistDenylist({ online: true, fetchImpl: failingFetch });
    expect(fallback.usernames).toEqual([...ANILIST_BANNED_USERNAMES]);
  });

  it("merges remote usernames and ids without dropping local entries", () => {
    const merged = mergeAnilistDenylists(localAnilistDenylist(), {
      usernames: ["ExtraBan"],
      userIds: [42],
    });
    expect(isAnilistAccountBannedAgainst({ id: null, name: "extraban" }, merged)).toBe(true);
    expect(isAnilistAccountBannedAgainst({ id: 42, name: null }, merged)).toBe(true);
    expect(
      isAnilistAccountBannedAgainst(
        { id: null, name: ANILIST_BANNED_USERNAMES[0]! },
        merged,
      ),
    ).toBe(true);
  });
});
