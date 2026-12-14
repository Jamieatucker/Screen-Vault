"use client";

import { THEME_IDS, THEME_PALETTES, type ThemeId } from "@/lib/themes";

interface ThemeSettingsSectionProps {
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
}

export function ThemeSettingsSection({ theme, onThemeChange }: ThemeSettingsSectionProps) {
  return (
    <section className="space-y-3 rounded-2xl border border-lions-silver/40 bg-lions-panel p-4" aria-labelledby="theme-heading">
      <h2 id="theme-heading" className="text-lg font-semibold">
        Color theme
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {THEME_IDS.map((themeId) => {
          const palette = THEME_PALETTES[themeId];
          const selected = themeId === theme;
          return (
            <button
              key={themeId}
              type="button"
              aria-pressed={selected}
              className={`min-h-16 rounded-xl border px-3 py-3 text-left text-sm font-semibold ${
                selected ? "border-lions-white" : "border-lions-silver/50"
              }`}
              style={{ backgroundImage: palette.accentGradient, color: palette.onAccent }}
              onClick={() => onThemeChange(themeId)}
            >
              {palette.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
