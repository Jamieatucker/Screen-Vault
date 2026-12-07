import type { ReactNode } from "react";

interface MediaGridProps {
  children: ReactNode;
}

export function MediaGrid({ children }: MediaGridProps) {
  return <div className="vault-page grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}
