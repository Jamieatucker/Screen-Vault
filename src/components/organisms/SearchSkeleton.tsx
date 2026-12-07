export function SearchSkeleton() {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="vault-skeleton flex items-center gap-3 rounded-xl px-3 py-2">
          <div className="h-16 w-12 rounded-md bg-lions-navy/70" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/3 rounded bg-lions-navy/70" />
            <div className="h-3 w-1/3 rounded bg-lions-navy/50" />
          </div>
        </div>
      ))}
    </div>
  );
}
