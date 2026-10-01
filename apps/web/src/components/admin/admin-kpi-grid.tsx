import type { AdminKpiMetric } from "@gah/types";

interface AdminKpiGridProps {
  kpis: AdminKpiMetric[];
}

function formatDelta(metric: AdminKpiMetric): string | null {
  if (!metric.hasBaseline || metric.change === null) {
    return null;
  }
  const sign = metric.change > 0 ? "+" : "";
  const pct = metric.changePercent !== null ? ` (${sign}${metric.changePercent}%)` : "";
  return `${sign}${metric.change}${pct} vs previous period`;
}

export function AdminKpiGrid({ kpis }: AdminKpiGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {kpis.map((metric) => {
        const delta = formatDelta(metric);
        const isRate = metric.key.includes("rate");
        const displayValue = isRate ? `${metric.value}%` : metric.value.toLocaleString();

        return (
          <article
            key={metric.key}
            className="border-outline-variant/40 bg-surface-container-low rounded-2xl border p-5 shadow-sm"
          >
            <p className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
              {metric.label}
            </p>
            <p className="font-display-lg text-display-lg text-on-surface mt-2 font-bold tabular-nums">
              {displayValue}
            </p>
            {delta ? (
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">{delta}</p>
            ) : metric.previousValue === 0 && metric.value === 0 ? (
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                No data for this period yet.
              </p>
            ) : (
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                No comparison baseline for this period.
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}
