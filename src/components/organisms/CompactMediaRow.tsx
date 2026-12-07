"use client";

import type { ReactNode } from "react";
import { CoverArt } from "@/components/atoms/CoverArt";
import { compactSearchFields } from "@/lib/episodes";
import type { MediaItem } from "@/types/media";

interface CompactMediaRowProps {
  item: MediaItem;
  action?: ReactNode;
  onOpen?: () => void;
}

export function CompactMediaRow({ item, action, onOpen }: CompactMediaRowProps) {
  const fields = compactSearchFields(item.title, item.episodeCount);
  const body = (
    <>
      <div className="h-16 w-12 shrink-0 overflow-hidden rounded-md bg-lions-navy">
        <CoverArt src={item.coverUrl} alt="" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-semibold text-lions-white">{fields.title}</h3>
        <p className="text-xs text-lions-silver">{fields.episodes}</p>
      </div>
    </>
  );

  return (
    <article className="vault-row vault-enter flex items-center gap-3 rounded-xl border border-lions-silver/40 bg-lions-panel px-3 py-2">
      {onOpen ? (
        <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={onOpen}>
          {body}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3">{body}</div>
      )}
      {action}
    </article>
  );
}
