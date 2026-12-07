# Screen Vault media tabs

```mermaid
flowchart TD
  Main["main px-4"] --> Tabs[".vault-tabs sticky"]
  Tabs --> Bleed["Negative 1rem margins span the content column"]
  Tabs --> Pad["Padding 1rem keeps buttons aligned with search"]
  Tabs --> NoFill["No background on the tab section"]
  Tabs --> Shadow["Accent box-shadow separates tabs from content"]
  Bleed --> Phone["Phone and tablet: bar matches the page width"]
  Bleed --> Desktop["Desktop: bar matches max-w-5xl"]
```
