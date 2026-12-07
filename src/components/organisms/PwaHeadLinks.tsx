"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { publicAsset } from "@/lib/asset-path";

function upsertLink(rel: string, href: string): void {
  const existing = document.head.querySelector(`link[rel="${rel}"]`);
  const link = existing instanceof HTMLLinkElement ? existing : document.createElement("link");
  link.rel = rel;
  link.href = href;
  if (!existing) {
    document.head.appendChild(link);
  }
}

export function PwaHeadLinks() {
  const pathname = usePathname() ?? "/";

  useEffect(() => {
    upsertLink("manifest", publicAsset("manifest.json", pathname));
    upsertLink("icon", publicAsset("icon-192.png", pathname));
    upsertLink("apple-touch-icon", publicAsset("icon-192.png", pathname));
  }, [pathname]);

  return null;
}
