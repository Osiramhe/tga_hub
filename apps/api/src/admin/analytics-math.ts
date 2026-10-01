export function conversionRate(numerator: number, denominator: number): number | null {
  if (denominator <= 0) return null;
  return Math.round((numerator / denominator) * 1000) / 10;
}

export function chooseTimeseriesGranularity(start: Date, end: Date): "hourly" | "daily" {
  const spanMs = end.getTime() - start.getTime();
  return spanMs <= 7 * 86400000 ? "hourly" : "daily";
}

export function bucketKey(d: Date, granularity: "hourly" | "daily"): string {
  if (granularity === "hourly") {
    const t = new Date(d);
    t.setMinutes(0, 0, 0);
    return t.toISOString();
  }
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const y = parts.find((p) => p.type === "year")?.value ?? "1970";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${day}T00:00:00+01:00`;
}
