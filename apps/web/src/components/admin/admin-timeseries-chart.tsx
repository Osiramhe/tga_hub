import type { AdminTimeseriesPoint } from "@gah/types";

interface AdminTimeseriesChartProps {
  points: AdminTimeseriesPoint[];
}

export function AdminTimeseriesChart({ points }: AdminTimeseriesChartProps) {
  if (!points.length) {
    return (
      <div className="border-outline-variant/40 bg-surface-container-low rounded-2xl border p-6">
        <p className="font-body-md text-body-md text-on-surface font-semibold">Traffic over time</p>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-3">
          No session or page-view data recorded for this period.
        </p>
      </div>
    );
  }

  const max = Math.max(...points.map((p) => Math.max(p.sessions, p.pageViews, p.visitors)), 1);

  return (
    <div className="border-outline-variant/40 bg-surface-container-low rounded-2xl border p-6">
      <p className="font-body-md text-body-md text-on-surface font-semibold">Traffic over time</p>
      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
        Sessions and page views (visit events) by time bucket.
      </p>
      <div className="mt-6 flex h-48 items-end gap-1">
        {points.map((point) => {
          const sessionHeight = `${Math.round((point.sessions / max) * 100)}%`;
          const pageHeight = `${Math.round((point.pageViews / max) * 100)}%`;
          return (
            <div
              key={point.bucket}
              className="flex min-w-0 flex-1 flex-col justify-end gap-1"
              title={point.bucket}
            >
              <div className="flex h-full items-end gap-0.5">
                <div
                  className="bg-secondary/80 w-1/2 rounded-t"
                  style={{ height: sessionHeight }}
                />
                <div
                  className="bg-secondary-fixed/60 w-1/2 rounded-t"
                  style={{ height: pageHeight }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="font-body-sm text-body-sm text-on-surface-variant mt-4 flex gap-4">
        <span className="inline-flex items-center gap-2">
          <span className="bg-secondary/80 inline-block h-2 w-2 rounded-full" /> Sessions
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="bg-secondary-fixed/60 inline-block h-2 w-2 rounded-full" /> Page views
        </span>
      </div>
    </div>
  );
}
