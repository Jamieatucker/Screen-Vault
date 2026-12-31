# Viewport-safe details sheet

```mermaid
flowchart TD
  Tap["Tap a title or Details"] --> Dialog["Native dialog"]
  Dialog --> Phone{"Viewport under 640px?"}
  Phone -->|yes| Sheet["Bottom sheet + grabber"]
  Phone -->|no| Center["Centered panel"]
  Sheet --> Dismiss["Swipe down, Close, Escape, or backdrop"]
  Center --> Dismiss
  TabBar["Bottom tab bar + safe area"] --> Pad["Main content padded above tabs"]
```
