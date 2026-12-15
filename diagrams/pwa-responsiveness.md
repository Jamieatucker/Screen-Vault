# PWA responsiveness (input → paint)

```mermaid
flowchart TD
  Type[Search keystroke] --> Local[SearchPanel local query]
  Local --> Debounce[Debounced catalog fetch]
  Debounce --> Stale[Keep prior results visible]
  Add[Tap Add] --> Shelf[upsertEntry immediately]
  Shelf --> Enrich[enrichMediaItem in background]
  Progress[Episode +/-] --> State[setState sync]
  State --> Disk[Debounced IDB + localStorage write]
  SW[New service worker installed] --> Banner[Refresh banner]
  Banner --> Skip[SKIP_WAITING then reload]
```
