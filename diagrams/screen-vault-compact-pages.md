# Screen Vault compact lists and pages

```mermaid
flowchart TD
  Search[Catalog search] --> CompactSearch[Cover, title, episodes]
  CompactSearch --> AddDefault[Add to Plan to Watch]
  CompactSearch --> Details[Details sheet]

  Shelf[Anime / TV / Movies] --> Dropdowns[Five shelf dropdowns]
  Dropdowns -->|open and has titles| CompactShelf[Cover, title, episodes]
  Dropdowns -->|closed| Hidden[Entries hidden]
  CompactShelf --> Details
  CompactShelf --> Pager[Single bottom pager]
  Pager --> Slice[Show one page of the open shelf]
```
