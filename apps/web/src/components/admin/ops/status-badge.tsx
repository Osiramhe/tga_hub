export function StatusBadge({ value }: { value: string }) {
  const tone =
    value === "PUBLISHED" || value === "LIVE"
      ? "bg-secondary-container/40 text-on-secondary-container"
      : value === "DRAFT"
        ? "bg-surface-container-high text-on-surface-variant"
        : value === "ARCHIVED" || value === "CANCELLED"
          ? "bg-outline-variant/20 text-on-surface-variant"
          : "bg-surface-container-high text-on-surface";

  return (
    <span
      className={`font-label-caps text-label-caps inline-flex rounded-full px-2 py-0.5 uppercase tracking-wider ${tone}`}
    >
      {value.replace(/_/g, " ")}
    </span>
  );
}
