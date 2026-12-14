# AniList JSON Import — User Journey

```mermaid
flowchart TD
  OpenSettings[Open Settings] --> ChooseFile[Choose AniList JSON file]
  ChooseFile --> SizeCheck{Under size limit?}
  SizeCheck -->|no| ShowTooLarge[Show file too large]
  SizeCheck -->|yes| ParseJson[Parse and detect format]
  ParseJson -->|invalid| ShowInvalid[Show invalid file message]
  ParseJson -->|GraphQL or GDPR| ExtractUser[Read user name and id]
  ExtractUser --> BanCheck{On merged denylist?}
  BanCheck -->|yes| RejectBanned[Refuse import]
  BanCheck -->|no| FormatFork{GDPR export?}
  FormatFork -->|no GraphQL| MapEntries[Map MediaListCollection]
  FormatFork -->|yes| NeedNet{Online?}
  NeedNet -->|no| ShowOffline[Ask to retry online]
  NeedNet -->|yes| Enrich[Batch fetch anime by series_id]
  Enrich --> MapGdpr[Build WatchEntry rows]
  MapEntries --> UpsertAnime[Upsert anime into vault]
  MapGdpr --> UpsertAnime
  UpsertAnime --> Persist[Save IndexedDB plus localStorage]
  Persist --> ShowSummary[Show added and updated counts]
  UpsertAnime --> AnimeTab[Anime shelves refresh]
```
