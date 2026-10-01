import type { AdminDatePreset, AdminDateRange } from "@gah/types";

const LAGOS_TZ = "Africa/Lagos";

export function resolveAdminDateRange(
  preset: AdminDatePreset,
  customStart?: string | null,
  customEnd?: string | null,
  campaignStartsAt?: Date | null,
  campaignEndsAt?: Date | null,
): { current: { start: Date; end: Date }; previous: { start: Date; end: Date } | null } {
  const now = new Date();
  const end = new Date(now);
  let start = new Date(now);
  let previous: { start: Date; end: Date } | null = null;

  const startOfDayLagos = (d: Date): Date => {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: LAGOS_TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(d);
    const y = parts.find((p) => p.type === "year")?.value ?? "1970";
    const m = parts.find((p) => p.type === "month")?.value ?? "01";
    const day = parts.find((p) => p.type === "day")?.value ?? "01";
    return new Date(`${y}-${m}-${day}T00:00:00+01:00`);
  };

  switch (preset) {
    case "today": {
      start = startOfDayLagos(now);
      const prevEnd = new Date(start);
      const prevStart = new Date(start);
      prevStart.setDate(prevStart.getDate() - 1);
      previous = { start: prevStart, end: prevEnd };
      break;
    }
    case "yesterday": {
      end.setTime(startOfDayLagos(now).getTime());
      start = new Date(end);
      start.setDate(start.getDate() - 1);
      const prevEnd = new Date(start);
      const prevStart = new Date(start);
      prevStart.setDate(prevStart.getDate() - 1);
      previous = { start: prevStart, end: prevEnd };
      break;
    }
    case "last_7_days": {
      start = new Date(end);
      start.setDate(start.getDate() - 7);
      const prevEnd = new Date(start);
      const prevStart = new Date(start);
      prevStart.setDate(prevStart.getDate() - 7);
      previous = { start: prevStart, end: prevEnd };
      break;
    }
    case "last_30_days": {
      start = new Date(end);
      start.setDate(start.getDate() - 30);
      const prevEnd = new Date(start);
      const prevStart = new Date(start);
      prevStart.setDate(prevStart.getDate() - 30);
      previous = { start: prevStart, end: prevEnd };
      break;
    }
    case "campaign_period": {
      start = campaignStartsAt
        ? new Date(campaignStartsAt)
        : new Date(end.getTime() - 30 * 86400000);
      if (campaignEndsAt) {
        end.setTime(Math.min(end.getTime(), new Date(campaignEndsAt).getTime()));
      }
      previous = null;
      break;
    }
    case "custom":
    default: {
      if (customStart && customEnd) {
        start = new Date(customStart);
        end.setTime(new Date(customEnd).getTime());
      } else {
        start.setDate(start.getDate() - 7);
      }
      const duration = end.getTime() - start.getTime();
      if (duration > 0) {
        previous = {
          start: new Date(start.getTime() - duration),
          end: new Date(start.getTime()),
        };
      }
      break;
    }
  }

  return { current: { start, end }, previous };
}

export function toAdminDateRangeMeta(
  preset: AdminDatePreset,
  start: Date,
  end: Date,
): AdminDateRange {
  return {
    preset,
    start: start.toISOString(),
    end: end.toISOString(),
    timezone: LAGOS_TZ,
  };
}

export function buildKpi(
  key: string,
  label: string,
  value: number,
  previousValue: number | null,
): import("@gah/types").AdminKpiMetric {
  const hasBaseline = previousValue !== null && previousValue > 0;
  const change = previousValue !== null ? value - previousValue : null;
  const changePercent =
    hasBaseline && change !== null ? Math.round((change / previousValue) * 1000) / 10 : null;

  return {
    key,
    label,
    value,
    previousValue,
    change,
    changePercent,
    hasBaseline,
  };
}
