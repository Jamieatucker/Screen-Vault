# Shelf landing preference

When a user opens Anime, TV Shows, or Movies, Screen Vault selects the first shelf that already has titles for that media type (Watching → Completed → On Hold → Dropped → Plan to Watch). Empty “No … on Watching” only appears when that media type has nothing saved, or when the user manually opens an empty shelf.

```mermaid
flowchart LR
  Open[Open media tab] --> Ready{Vault ready?}
  Ready -->|no| Wait[Keep Watching until load]
  Ready -->|yes| Scan[Scan shelves in order]
  Wait --> Ready
  Scan --> Hit{Found titles?}
  Hit -->|yes| Select[Select that shelf]
  Hit -->|no| Watching[Stay on Watching empty state]
  Select --> Browse[Show titles]
```
