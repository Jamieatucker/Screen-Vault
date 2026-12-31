"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAME } from "@/lib/constants";
import { publicAsset } from "@/lib/asset-path";

interface AppHeaderProps {
  title: string;
}

export function AppHeader({ title }: AppHeaderProps) {
  const pathname = usePathname() ?? "/";
  const iconSrc = publicAsset("icon-192.png", pathname);

  return (
    <header className="vault-header sticky top-0 z-40 border-b border-lions-silver/40 bg-lions-navy/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <Link
          href="./"
          aria-label="Screen Vault home"
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center text-lions-white"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={iconSrc} alt="" width={40} height={40} className="h-10 w-10 bg-transparent" />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-wide text-lions-silver">{APP_NAME}</p>
          <h1 className="truncate text-2xl font-bold leading-tight text-lions-white">{title}</h1>
        </div>
      </div>
    </header>
  );
}
