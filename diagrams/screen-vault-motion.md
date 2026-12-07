# Screen Vault motion

```mermaid
flowchart LR
  Input[Hover, press, page change, search wait] --> Motion[Transform and opacity only]
  Motion --> Cards[Card lift]
  Motion --> Press[Button scale]
  Motion --> Enter[List fade and rise]
  Motion --> Toast[Toast slide up]
  Motion --> Skeleton[Search shimmer]
  Motion --> Sticky[Sticky tabs and header offset]
  Motion --> Reduced{prefers-reduced-motion}
  Reduced -->|yes| Still[Animations and transitions off]
  Reduced -->|no| Paint[GPU-friendly frames]
```
