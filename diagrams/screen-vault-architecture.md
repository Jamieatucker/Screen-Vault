# Screen Vault Architecture

```mermaid
flowchart TB
  User((User on phone or desktop))
  User --> Home["/ hash tabs"]
  Home --> Anime["#anime"]
  Home --> TV["#tv"]
  Home --> Movies["#movie"]
  Home --> StatsHash["#stats"]
  Home --> SettingsHash["#settings"]

  Anime --> Shell[TrackerShell]
  TV --> Shell
  Movies --> Shell
  StatsHash --> Stats[D3 watch stats]
  SettingsHash --> Settings[Theme + AniList username or JSON]
  MediaTabs --> DetailsModal[Media Details modal]

  Shell --> Search[SearchPanel]
  Shell --> ShelfNav[Five watch shelves]
  Shell --> Progress[Episode progress]
  Shell --> Rating[Personal rating]
  Shell --> Stats
  Search --> CompactSearch[Compact cover / title / episodes]
  Search --> ShelfPick[Choose shelf on add]
  Search --> Adapters{Catalog adapters}
  Adapters --> Jikan[Jikan then Tenrai / AniList]
  Adapters --> TVMaze[TV Maze]
  Adapters --> FMDB[Free Movie DB then FreeAPI]
  FMDB --> Wiki[Wikipedia / Wikidata enrich]
  Settings --> AniListList[AniList MediaListCollection]
  Settings --> AniListJson[AniList JSON upsert denylist]
  AniListList --> Schema[MediaItem]
  AniListJson --> Schema
  Jikan --> Schema
  TVMaze --> Schema
  FMDB --> Schema
  Wiki --> Schema
  Schema --> Cards[Media cards]
  Cards --> Store[(IndexedDB + localStorage backup)]
  Store --> Pages[Page size 5 / 10 / 25 / 50]
  Pages --> ShelfNav
  Store --> Stats
  Progress --> Store
  Rating --> Store
  ShelfPick --> Store
  Settings --> Store
  Settings --> Theme[Gradient CSS variables]
  Shell --> SW[sw.js + manifest]
  Store --> Offline[Offline reopen on phone]
  SW --> Offline
```
