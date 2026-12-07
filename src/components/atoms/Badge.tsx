interface BadgeProps {
  children: string;
  tone?: "blue" | "silver";
}

export function Badge({ children, tone = "blue" }: BadgeProps) {
  const toneClass =
    tone === "blue" ? "bg-lions-blue text-lions-white" : "bg-lions-silver text-lions-navy";
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${toneClass}`}>
      {children}
    </span>
  );
}
