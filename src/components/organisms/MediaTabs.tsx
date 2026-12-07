import { MEDIA_LABELS } from "@/lib/constants";
import { MEDIA_TYPES, type MediaType } from "@/types/media";

interface MediaTabsProps {
  active?: MediaType;
  onChange?: (mediaType: MediaType) => void;
}

export function MediaTabs({ active, onChange }: MediaTabsProps) {
  return (
    <nav aria-label="Media groups" className="vault-tabs grid grid-cols-3 gap-2">
      {MEDIA_TYPES.map((mediaType) => {
        const selected = mediaType === active;
        return (
          <button
            key={mediaType}
            type="button"
            className={`vault-press flex min-h-11 items-center justify-center rounded-lg text-sm font-semibold ${
              selected
                ? "bg-lions-blue text-lions-white"
                : "border border-lions-silver bg-lions-panel text-lions-silver"
            }`}
            aria-pressed={selected}
            onClick={() => onChange?.(mediaType)}
          >
            {MEDIA_LABELS[mediaType]}
          </button>
        );
      })}
    </nav>
  );
}
