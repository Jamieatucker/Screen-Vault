# Screen Vault Architecture

```mermaid
flowchart TB
  User((User on phone or desktop))
  User --> Home["/ hash tabs"]
  Home --> Anime["#anime"]
  Home --> TV["#tv"]
  Home --> Movies["#movie"]
  Home --> SettingsHash["#settings"]
  StatsHash["#stats"] --> SettingsHash

  Anime --> Shell[TrackerShell]
  TV --> Shell
  Movies --> Shell
  SettingsHash --> Settings[Theme + stats + AniList username or JSON]
  TabBar[Bottom tab bar] --> Anime
  TabBar --> TV
  TabBar --> Movies
  TabBar --> SettingsHash
  Shell --> DetailsModal[Media Details sheet]

  Shell --> Search[SearchPanel]
  Shell --> ShelfBoard[Five collapsible shelf dropdowns]
  Shell --> Progress[Episode progress]
  Shell --> Rating[Personal rating]
  Search --> CompactSearch[Compact cover / title / episodes]
  Search --> ShelfPick[Choose shelf on add]
  Search --> Adapters{Catalog adapters}
  Adapters --> Jikan[Jikan then Tenrai / AniList]
  Adapters --> TVMaze[TV Maze]
  Adapters --> FMDB[Free Movie DB then FreeAPI]
  FMDB --> Wiki[Wikipedia / Wikidata enrich]
  Settings --> AniListList[AniList MediaListCollection]
  Settings --> AniListJson[AniList JSON upsert denylist]
  Settings --> Stats[D3 watch stats]
  AniListList --> Schema[MediaItem]
  AniListJson --> Schema
  Jikan --> Schema
  TVMaze --> Schema
  FMDB --> Schema
  Wiki --> Schema
  Schema --> CompactRows[Compact media rows]
  CompactRows --> Store[(IndexedDB + localStorage backup)]
  Store --> Pages[Bottom pager 5 / 10 / 25 / 50]
  Pages --> ShelfBoard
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
