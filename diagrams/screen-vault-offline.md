# Offline list on a phone

```mermaid
flowchart TD
  Phone[Phone opens Screen Vault]
  Phone --> Shell{Cached app shell?}
  Shell -->|yes| UI[Tracker UI]
  Shell -->|no, first visit| Net[Network load]
  Net --> Cache[Service worker cache]
  Cache --> UI
  UI --> Store[(IndexedDB + localStorage backup)]
  Store --> List[Saved shelves, ratings, stats]
  UI --> Search{Catalog search?}
  Search -->|online| APIs[Catalog APIs]
  Search -->|offline or failed| Message[Search needs the internet]
  Message --> List
  Store --> Backup[Settings vault backup]
```
