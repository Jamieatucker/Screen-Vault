# iOS bottom tab bar

```mermaid
flowchart TD
  Launch["Open Screen Vault"] --> Hash{"Hash?"}
  Hash -->|empty or unknown| Anime["#anime"]
  Hash -->|#tv| TV["TV tracker"]
  Hash -->|#movie| Movies["Movies tracker"]
  Hash -->|#settings or #stats| Settings["Settings + stats"]
  Anime --> Shell[TrackerShell]
  TV --> Shell
  Movies --> Shell
  Settings --> Panel[SettingsPanel]
  TabBar["Fixed bottom tab bar"] --> Anime
  TabBar --> TV
  TabBar --> Movies
  TabBar --> Settings
  Shell --> Search[Search + shelves]
  Search --> Sheet[Centered details modal]
```
