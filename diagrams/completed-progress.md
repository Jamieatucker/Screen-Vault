# Completed episode autofill

```mermaid
flowchart TD
  Add[Add or move to Completed] --> Known{episodeCount known?}
  Known -->|yes| Fill[Set episodesWatched to episodeCount]
  Known -->|no| Keep[Keep current progress]
  Fill --> Save[Save WatchEntry]
  Keep --> Save
```
