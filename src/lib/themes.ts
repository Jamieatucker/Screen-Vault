export const THEME_IDS = [
  "red",
  "yellow",
  "green",
  "black",
  "blue",
  "white",
  "purple",
  "pink",
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export const DEFAULT_THEME: ThemeId = "blue";
export const THEME_STORAGE_KEY = "screenvault.theme.v1";

export interface ThemePalette {
  id: ThemeId;
  label: string;
  accent: string;
  accentDark: string;
  muted: string;
  onAccent: string;
  bg: string;
  panel: string;
  text: string;
  bgGradient: string;
  accentGradient: string;
  panelGradient: string;
}

export const THEME_PALETTES: Record<ThemeId, ThemePalette> = {
  red: {
    id: "red",
    label: "Red",
    accent: "#E11D48",
    accentDark: "#9F1239",
    muted: "#F4C7D0",
    onAccent: "#FFFFFF",
    bg: "#2A0610",
    panel: "#4A0F1C",
    text: "#FFFFFF",
    bgGradient: "linear-gradient(135deg, #3B0714 0%, #7F1D1D 45%, #E11D48 100%)",
    accentGradient: "linear-gradient(120deg, #FB7185 0%, #E11D48 50%, #9F1239 100%)",
    panelGradient: "linear-gradient(160deg, #4A0F1C 0%, #7F1D1D 100%)",
  },
  yellow: {
    id: "yellow",
    label: "Yellow",
    accent: "#EAB308",
    accentDark: "#A16207",
    muted: "#FDE68A",
    onAccent: "#1C1403",
    bg: "#3B2A04",
    panel: "#5B4308",
    text: "#FFF7D6",
    bgGradient: "linear-gradient(135deg, #422006 0%, #A16207 50%, #FACC15 100%)",
    accentGradient: "linear-gradient(120deg, #FDE047 0%, #EAB308 50%, #CA8A04 100%)",
    panelGradient: "linear-gradient(160deg, #713F12 0%, #A16207 100%)",
  },
  green: {
    id: "green",
    label: "Green",
    accent: "#16A34A",
    accentDark: "#166534",
    muted: "#BBF7D0",
    onAccent: "#FFFFFF",
    bg: "#052E16",
    panel: "#14532D",
    text: "#F0FDF4",
    bgGradient: "linear-gradient(135deg, #052E16 0%, #166534 50%, #22C55E 100%)",
    accentGradient: "linear-gradient(120deg, #4ADE80 0%, #16A34A 50%, #166534 100%)",
    panelGradient: "linear-gradient(160deg, #14532D 0%, #166534 100%)",
  },
  black: {
    id: "black",
    label: "Black",
    accent: "#A3A3A3",
    accentDark: "#525252",
    muted: "#D4D4D4",
    onAccent: "#0A0A0A",
    bg: "#050505",
    panel: "#171717",
    text: "#FAFAFA",
    bgGradient: "linear-gradient(135deg, #000000 0%, #171717 50%, #404040 100%)",
    accentGradient: "linear-gradient(120deg, #737373 0%, #A3A3A3 50%, #E5E5E5 100%)",
    panelGradient: "linear-gradient(160deg, #0A0A0A 0%, #262626 100%)",
  },
  blue: {
    id: "blue",
    label: "Blue",
    accent: "#0076B6",
    accentDark: "#005A8C",
    muted: "#B0B7BC",
    onAccent: "#FFFFFF",
    bg: "#041E2E",
    panel: "#0B3044",
    text: "#FFFFFF",
    bgGradient: "linear-gradient(135deg, #041E2E 0%, #005A8C 50%, #38BDF8 100%)",
    accentGradient: "linear-gradient(120deg, #38BDF8 0%, #0076B6 50%, #005A8C 100%)",
    panelGradient: "linear-gradient(160deg, #0B3044 0%, #0E4A6B 100%)",
  },
  white: {
    id: "white",
    label: "White",
    accent: "#334155",
    accentDark: "#0F172A",
    muted: "#475569",
    onAccent: "#FFFFFF",
    bg: "#F8FAFC",
    panel: "#E2E8F0",
    text: "#0F172A",
    bgGradient: "linear-gradient(135deg, #FFFFFF 0%, #E2E8F0 50%, #CBD5E1 100%)",
    accentGradient: "linear-gradient(120deg, #64748B 0%, #334155 50%, #0F172A 100%)",
    panelGradient: "linear-gradient(160deg, #FFFFFF 0%, #E2E8F0 100%)",
  },
  purple: {
    id: "purple",
    label: "Purple",
    accent: "#7C3AED",
    accentDark: "#5B21B6",
    muted: "#DDD6FE",
    onAccent: "#FFFFFF",
    bg: "#1E1033",
    panel: "#3B1D63",
    text: "#F5F3FF",
    bgGradient: "linear-gradient(135deg, #1E1033 0%, #5B21B6 50%, #C084FC 100%)",
    accentGradient: "linear-gradient(120deg, #C084FC 0%, #7C3AED 50%, #5B21B6 100%)",
    panelGradient: "linear-gradient(160deg, #3B1D63 0%, #5B21B6 100%)",
  },
  pink: {
    id: "pink",
    label: "Pink",
    accent: "#DB2777",
    accentDark: "#9D174D",
    muted: "#FBCFE8",
    onAccent: "#FFFFFF",
    bg: "#3B0A24",
    panel: "#701A45",
    text: "#FFF1F7",
    bgGradient: "linear-gradient(135deg, #3B0A24 0%, #9D174D 50%, #F472B6 100%)",
    accentGradient: "linear-gradient(120deg, #F9A8D4 0%, #DB2777 50%, #9D174D 100%)",
    panelGradient: "linear-gradient(160deg, #701A45 0%, #9D174D 100%)",
  },
};

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && (THEME_IDS as readonly string[]).includes(value);
}

export function parseThemeId(value: unknown): ThemeId {
  return isThemeId(value) ? value : DEFAULT_THEME;
}

export function applyTheme(themeId: ThemeId, root: HTMLElement = document.documentElement): void {
  const palette = THEME_PALETTES[themeId];
  root.dataset.theme = themeId;
  root.style.colorScheme = themeId === "white" ? "light" : "dark";
  root.style.setProperty("--theme-accent", palette.accent);
  root.style.setProperty("--theme-accent-dark", palette.accentDark);
  root.style.setProperty("--theme-muted", palette.muted);
  root.style.setProperty("--theme-on-accent", palette.onAccent);
  root.style.setProperty("--theme-bg", palette.bg);
  root.style.setProperty("--theme-panel", palette.panel);
  root.style.setProperty("--theme-text", palette.text);
  root.style.setProperty("--theme-bg-gradient", palette.bgGradient);
  root.style.setProperty("--theme-accent-gradient", palette.accentGradient);
  root.style.setProperty("--theme-panel-gradient", palette.panelGradient);
}

export function readStoredTheme(storage: Pick<Storage, "getItem"> | null): ThemeId {
  if (!storage) {
    return DEFAULT_THEME;
  }
  return parseThemeId(storage.getItem(THEME_STORAGE_KEY));
}

export function writeStoredTheme(storage: Pick<Storage, "setItem"> | null, themeId: ThemeId): void {
  storage?.setItem(THEME_STORAGE_KEY, themeId);
}
