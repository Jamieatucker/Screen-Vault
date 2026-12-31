import type { ReactNode } from "react";
import type { AppView } from "@/lib/app-view";

interface TabIconProps {
  view: AppView;
  className?: string;
}

interface IconFrameProps {
  children: ReactNode;
  className?: string;
  filled?: boolean;
}

function IconFrame({ children, className, filled = false }: IconFrameProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function AnimeIcon({ className }: { className?: string }) {
  return (
    <IconFrame className={className} filled>
      {/* Hiragino katakana ア outline: top bar with right hook, curved sweep, and short stem. */}
      <path d="M20.82 2.58C20.38 2.75 20.38 2.75 18.74 2.75H5.58C4.18 2.75 3.5 2.7 2.67 2.58V4.47C3.57 4.37 4.21 4.34 5.56 4.34H19.47C18.76 5.74 17.86 6.94 16.73 7.99C15.58 9.07 14.57 9.66 12.86 10.32C13.49 10.89 13.69 11.11 14.06 11.72C17.24 10.25 19.52 8.02 21.21 4.74C21.51 4.15 21.55 4.07 21.8 3.76ZM10.14 6.84C10.21 7.31 10.24 7.48 10.24 8.17C10.24 12.94 9.28 15.44 6.68 17.52C5.41 18.58 4.18 19.19 2.2 19.78C2.79 20.39 2.96 20.64 3.33 21.42C6.29 20.29 8.1 19.07 9.6 17.18C11.27 15.07 11.95 12.65 12.02 8.56C12.05 7.28 12.05 7.28 12.12 6.84Z" />
    </IconFrame>
  );
}

function TvIcon({ className }: { className?: string }) {
  return (
    <IconFrame className={className}>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M8 21h8" />
      <path d="M12 18v3" />
    </IconFrame>
  );
}

function MovieIcon({ className }: { className?: string }) {
  return (
    <IconFrame className={className}>
      {/* Classic closed clapperboard: striped top stick over a slate body. */}
      <rect x="3" y="10.2" width="18" height="10.3" rx="1.6" />
      <path d="M3 10.2 5.35 4.55h13.3L21 10.2" />
      <path d="M8.15 4.55 10.4 10.2" />
      <path d="M13.05 4.55 15.3 10.2" />
      <path d="M17.95 4.55 20.15 10.2" />
    </IconFrame>
  );
}

function SettingsIcon({ className }: { className?: string }) {
  return (
    <IconFrame className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M4.8 7.2l1.9 1.1M17.3 15.7l1.9 1.1M4.8 16.8l1.9-1.1M17.3 8.3l1.9-1.1" />
    </IconFrame>
  );
}

export function TabIcon({ view, className }: TabIconProps) {
  if (view === "anime") {
    return <AnimeIcon className={className} />;
  }
  if (view === "tv") {
    return <TvIcon className={className} />;
  }
  if (view === "movie") {
    return <MovieIcon className={className} />;
  }
  return <SettingsIcon className={className} />;
}
