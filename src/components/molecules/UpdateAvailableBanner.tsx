interface UpdateAvailableBannerProps {
  onRefresh: () => void;
}

export function UpdateAvailableBanner({ onRefresh }: UpdateAvailableBannerProps) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2"
      role="status"
      aria-live="polite"
    >
      <div className="flex w-full max-w-md items-center gap-3 rounded-xl border border-lions-silver/50 bg-lions-panel px-4 py-3 shadow-card">
        <p className="flex-1 text-sm text-lions-white">New version available</p>
        <button
          type="button"
          className="vault-press min-h-11 min-w-11 rounded-lg border border-transparent bg-lions-blue px-3 text-sm font-semibold text-[color:var(--theme-on-accent)]"
          onClick={onRefresh}
        >
          Refresh
        </button>
      </div>
    </div>
  );
}
