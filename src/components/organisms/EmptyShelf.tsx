interface EmptyShelfProps {
  title: string;
  body: string;
}

export function EmptyShelf({ title, body }: EmptyShelfProps) {
  return (
    <div className="rounded-xl border border-dashed border-lions-silver/50 bg-lions-panel px-4 py-10 text-center">
      <h2 className="text-lg font-semibold text-lions-white">{title}</h2>
      <p className="mt-2 text-sm text-lions-silver">{body}</p>
    </div>
  );
}
