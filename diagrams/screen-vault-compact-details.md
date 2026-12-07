# Compact shelf details

```mermaid
flowchart TD
  CompactRow[Compact saved row] -->|Details| FullCard[Full saved card]
  FullCard -->|Compact on the card| CompactRow
  FullCard -->|Compact on the layout toggle| CompactRow
  CompactRow -->|Cards toggle| CardGrid[Saved cards grid]
  CardGrid -->|Compact toggle| CompactRow
```
