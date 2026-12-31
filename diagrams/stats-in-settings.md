# Stats in Settings

```mermaid
flowchart LR
  Vault[(IndexedDB vault)] --> StatsMath[summarizeWatchStats]
  StatsMath --> Charts[D3 StatsSection]
  SettingsTab[Settings tab] --> Theme[Theme]
  SettingsTab --> Charts
  SettingsTab --> Import[AniList import]
  SettingsTab --> Backup[Vault backup]
  MediaTabs[Anime / TV / Movies] --> Shelves[Search and shelves]
```
