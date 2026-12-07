import type { ListView } from "@/lib/view-prefs";

interface ViewToggleProps {
  value: ListView;
  onChange: (view: ListView) => void;
  label: string;
}

export function ViewToggle({ value, onChange, label }: ViewToggleProps) {
  return (
    <div className="inline-flex rounded-full border border-lions-silver/40 bg-lions-navy p-1" role="group" aria-label={label}>
      {(["comfortable", "compact"] as const).map((view) => {
        const selected = value === view;
        return (
          <button
            key={view}
            type="button"
            aria-pressed={selected}
            className={`vault-press min-h-11 rounded-full px-3 text-sm font-semibold ${
              selected ? "bg-lions-blue text-lions-white" : "text-lions-silver"
            }`}
            onClick={() => onChange(view)}
          >
            {view === "compact" ? "Compact" : "Cards"}
          </button>
        );
      })}
    </div>
  );
}
