# Collapsible shelf lists

```mermaid
flowchart TD
  MediaTab["Anime / TV / Movies"] --> Search[Compact search rows]
  MediaTab --> Board[ShelfBoard]
  Board --> Watching[Watching dropdown]
  Board --> Completed[Completed dropdown]
  Board --> Hold[On Hold dropdown]
  Board --> Dropped[Dropped dropdown]
  Board --> Plan[Plan to Watch dropdown]
  Watching -->|open and has titles| Rows[Compact rows]
  Rows --> Details[Details sheet]
  Rows --> Pager[Bottom pager only]
  Watching -->|closed| Hidden[Entries hidden]
```
