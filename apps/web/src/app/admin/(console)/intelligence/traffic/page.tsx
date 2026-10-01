import { Suspense } from "react";

import { AnalyticsFilterBar } from "@/components/admin/intelligence/analytics-filter-bar";
import { formatRate } from "@/components/admin/intelligence/format-rate";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";
import { adminFetch } from "@/lib/admin/server-api";
import type {
  AdminDeviceAnalyticsData,
  AdminGeoAnalyticsData,
  AdminSourceAnalyticsData,
  AdminTrafficAnalyticsData,
} from "@gah/types";

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

async function TrafficContent({ query }: { query: string }) {
  const trafficRes = await adminFetch<{ success: boolean; data?: AdminTrafficAnalyticsData }>(
    `/admin/analytics/traffic?eventSlug=${DEFAULT_EVENT_SLUG}&${query}`,
  );
  const sourcesRes = await adminFetch<{ success: boolean; data?: AdminSourceAnalyticsData }>(
    `/admin/analytics/sources?eventSlug=${DEFAULT_EVENT_SLUG}&dimension=source&${query}`,
  );
  const devicesRes = await adminFetch<{ success: boolean; data?: AdminDeviceAnalyticsData }>(
    `/admin/analytics/devices?eventSlug=${DEFAULT_EVENT_SLUG}&${query}`,
  );
  const geoRes = await adminFetch<{ success: boolean; data?: AdminGeoAnalyticsData }>(
    `/admin/analytics/geo`,
  );

  if (!trafficRes.ok || !trafficRes.json.success || !trafficRes.json.data) {
    return <p className="text-secondary text-sm">Could not load traffic analytics.</p>;
  }

  const summary = trafficRes.json.data.summary;
  const timeseries = trafficRes.json.data.timeseries;
  const sources =
    sourcesRes.ok && sourcesRes.json.success ? (sourcesRes.json.data?.rows ?? []) : [];
  const devices =
    devicesRes.ok && devicesRes.json.success ? (devicesRes.json.data?.devices ?? []) : [];
  const geo = geoRes.ok && geoRes.json.success ? geoRes.json.data : null;

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Visitors", summary.visitors],
          ["Sessions", summary.sessions],
          ["Page views", summary.pageViews],
          ["Registration starts", summary.registrationStarts],
          ["Registrations", summary.registrations],
          ["Watch clicks", summary.watchClicks],
          ["Share actions", summary.shareActions],
        ].map(([label, value]) => (
          <div key={label as string} className="border-outline-variant/40 rounded-xl border p-4">
            <p className="text-on-surface-variant text-xs">{label as string}</p>
            <p className="font-display-sm text-display-sm font-semibold">{value as number}</p>
          </div>
        ))}
      </div>

      <section className="space-y-2">
        <h2 className="font-display-sm text-display-sm font-semibold">Traffic over time</h2>
        {timeseries.length === 0 ? (
          <p className="text-on-surface-variant text-sm">No session data in this range.</p>
        ) : (
          <ul className="text-on-surface-variant max-h-64 overflow-y-auto font-mono text-xs">
            {timeseries.map((p) => (
              <li key={p.bucket}>
                {p.bucket} · visitors {p.visitors} · sessions {p.sessions} · registrations{" "}
                {p.registrations}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="font-display-sm text-display-sm font-semibold">By source</h2>
        <div className="overflow-x-auto rounded-xl border">
          <table className="min-w-full text-sm">
            <thead className="bg-surface-container-low text-on-surface-variant text-left">
              <tr>
                <th className="px-3 py-2">Source</th>
                <th className="px-3 py-2">Visitors</th>
                <th className="px-3 py-2">Starts</th>
                <th className="px-3 py-2">Registrations</th>
                <th className="px-3 py-2">Conversion</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((row) => (
                <tr key={row.key} className="border-outline-variant/30 border-t">
                  <td className="px-3 py-2">{row.label}</td>
                  <td className="px-3 py-2">{row.visitors}</td>
                  <td className="px-3 py-2">{row.registrationStarts}</td>
                  <td className="px-3 py-2">{row.registrations}</td>
                  <td className="px-3 py-2">{formatRate(row.conversionRate)}</td>
                </tr>
              ))}
              {sources.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-on-surface-variant px-3 py-4 text-center">
                    No attributed sessions in this range.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="font-display-sm text-display-sm font-semibold">Devices</h2>
        <ul className="text-sm">
          {devices.map((d) => (
            <li key={d.deviceCategory}>
              {d.deviceCategory}: {d.visitors} visitors · {d.registrations} registrations
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display-sm text-display-sm font-semibold">Geography</h2>
        <p className="text-on-surface-variant text-sm">
          {geo?.available
            ? "Geo data available."
            : (geo?.message ?? "Geographic data is not available.")}
        </p>
      </section>
    </div>
  );
}

export default async function AdminTrafficPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) query.set(k, v);
  }
  if (!query.has("preset")) query.set("preset", "last_7_days");

  return (
    <div className="space-y-4">
      <h1 className="font-display-md text-display-md font-bold">Traffic analytics</h1>
      <p className="text-on-surface-variant max-w-2xl">
        Sessions, page views, and conversion-oriented counts from attribution data (no fabricated
        metrics).
      </p>
      <Suspense fallback={<p className="text-sm">Loading filters…</p>}>
        <AnalyticsFilterBar />
      </Suspense>
      <Suspense key={query.toString()} fallback={<p className="text-sm">Loading traffic…</p>}>
        <TrafficContent query={query.toString()} />
      </Suspense>
    </div>
  );
}
