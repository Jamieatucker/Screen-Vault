# Screen Vault compact lists and pages

```mermaid
flowchart TD
  Search[Catalog search] --> ViewSearch{Search layout}
  ViewSearch -->|Compact| CompactSearch[Cover, title, episodes]
  ViewSearch -->|Cards| FullSearch[Full search cards with shelf picker]
  CompactSearch --> AddDefault[Add to Plan to Watch]
  FullSearch --> AddShelf[Add to chosen shelf]

  Shelf[Anime / TV / Movies shelf] --> ViewShelf{Saved layout}
  ViewShelf -->|Compact| CompactShelf[Cover, title, episodes]
  ViewShelf -->|Cards| FullShelf[Full saved cards]
  CompactShelf --> Details[Details expands the full card]
  CompactShelf --> Pager[Page size 5 / 10 / 25 / 50]
  FullShelf --> Pager
  Pager --> Slice[Show one page of the current shelf]
```
