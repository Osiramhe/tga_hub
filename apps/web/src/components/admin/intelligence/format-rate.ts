export function formatRate(value: number | null | undefined): string {
  if (value === null || value === undefined) return "N/A";
  return `${value}%`;
}
