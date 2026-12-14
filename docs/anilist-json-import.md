# AniList JSON Import

## Summary

Settings includes **Import AniList JSON**: the user uploads either:

1. An **AniList GDPR data download** (`user` + flat `lists` with `series_id` / numeric status codes), or
2. A saved **GraphQL** response (`User` + anime `MediaListCollection`).

Screen Vault refuses denylisted accounts, maps list rows onto the five shelves, then **upserts** anime into the local vault—new titles are added; matching `item.id` rows overwrite shelf, progress, personal rating, and metadata while keeping the original `addedAt`. TV and movie entries are never changed. Live username import remains a separate Settings box (network + add/skip).

GDPR files do not include titles or covers, so the first import **needs the network** once to batch-fetch anime metadata from AniList. GraphQL dumps with nested `media` stay offline-capable.

## User journey

See [diagrams/anilist-json-import.md](../diagrams/anilist-json-import.md).

## Components to change

| Area | File | Role |
| --- | --- | --- |
| UI shell | `src/components/organisms/SettingsPanel.tsx` | Composes theme / import / backup molecules |
| JSON UI | `src/components/molecules/AnilistJsonImportSection.tsx` | File picker, size check, process + upsert |
| Username UI | `src/components/molecules/AnilistUsernameImportSection.tsx` | Live username import |
| Theme / backup | `ThemeSettingsSection.tsx`, `VaultBackupSection.tsx` | Isolated Settings sections |
| Parse + process | `src/lib/anilist-json-import.ts` | Envelope detect, size cap, `processAnilistAnimeListJson` |
| GDPR helpers | `src/lib/anilist-gdpr.ts` | Status/series codes, row collection |
| Denylist | `src/lib/anilist-denylist.ts`, `public/anilist-denylist.json` | Local + optional online merge |
| Enrichment | `src/lib/apis/anilist-media-batch.ts` | GraphQL `id_in` batches of 50 |
| Merge | `src/lib/anilist-import.ts` | `upsertImportedEntries` |
| Tests | `tests/anilist-json-import.test.ts` | GDPR/GraphQL parse, ban, size, denylist merge |

## Security

- **S1:** Files larger than `ANILIST_JSON_MAX_BYTES` (5 MB) are rejected before parse.
- **S2:** Local denylist always applies. When online, `./anilist-denylist.json` is merged; offline keeps local constants.
- Case-insensitive username match; numeric user id match.
- Sample GDPR dumps under `config/json-imports/` stay gitignored (`config/`).
