# Media Details Modal — User Journey

```mermaid
flowchart TD
  Browse[Browse anime TV or movies] --> PickEntry[Tap Details on compact row card or search]
  PickEntry --> OpenModal[Open details modal]
  OpenModal --> ShowMeta[Show cover title episodes studio rating]
  ShowMeta --> SavedFork{Already saved?}
  SavedFork -->|yes| EditControls[Progress rate move remove]
  SavedFork -->|no| AddControls[Choose shelf and add]
  EditControls --> CloseModal[Close via X Escape or backdrop]
  AddControls --> CloseModal
  CloseModal --> StayOnList[List stays in place]
```
