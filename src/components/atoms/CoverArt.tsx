interface CoverArtProps {
  src: string | null;
  alt: string;
}

export function CoverArt({ src, alt }: CoverArtProps) {
  if (!src) {
    return (
      <div
        className="flex h-full min-h-full w-full items-center justify-center bg-lions-blue-dark text-sm text-lions-silver"
        aria-hidden="true"
      >
        No art
      </div>
    );
  }

  return (
    // Catalog CDNs vary; static export cannot use the Next image optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
  );
}
