"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAME } from "@/lib/constants";
import { publicAsset } from "@/lib/asset-path";

interface AppHeaderProps {
  onOpenStats?: () => void;
  onOpenSettings?: () => void;
  statsActive?: boolean;
  settingsActive?: boolean;
}

export function AppHeader({
  onOpenStats,
  onOpenSettings,
  statsActive = false,
  settingsActive = false,
}: AppHeaderProps) {
  const pathname = usePathname() ?? "/";
  const iconSrc = publicAsset("icon-192.png", pathname);

  return (
    <header className="vault-header sticky top-0 z-40 border-b border-lions-silver/40 bg-lions-navy/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="./" className="flex min-w-0 items-center gap-3 text-lions-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={iconSrc} alt="" width={40} height={40} className="h-10 w-10 rounded-lg" />
          <div className="min-w-0">
            <p className="truncate text-lg font-bold leading-tight">{APP_NAME}</p>
            <p className="truncate text-xs text-lions-silver">Track anime, TV, and movies</p>
          </div>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            className={`vault-press inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm font-semibold ${
              settingsActive
                ? "border-transparent bg-lions-blue text-[color:var(--theme-on-accent)]"
                : "border-lions-silver text-lions-silver"
            }`}
            aria-pressed={settingsActive}
            onClick={onOpenSettings}
          >
            Settings
          </button>
          <button
            type="button"
            className={`vault-press inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm font-semibold ${
              statsActive
                ? "border-transparent bg-lions-blue text-lions-white"
                : "border-lions-silver text-lions-silver"
            }`}
            aria-pressed={statsActive}
            onClick={onOpenStats}
          >
            Stats
          </button>
        </div>
      </div>
    </header>
  );
}
