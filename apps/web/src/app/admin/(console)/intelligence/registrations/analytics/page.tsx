import Link from "next/link";
import { Suspense } from "react";

import { AnalyticsFilterBar } from "@/components/admin/intelligence/analytics-filter-bar";
import { formatRate } from "@/components/admin/intelligence/format-rate";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";
import { adminFetch } from "@/lib/admin/server-api";
import type { AdminRegistrationAnalyticsData, AdminSourceAnalyticsData } from "@gah/types";

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

async function AnalyticsContent({ query }: { query: string }) {
  const regRes = await adminFetch<{ success: boolean; data?: AdminRegistrationAnalyticsData }>(
    `/admin/analytics/registration?eventSlug=${DEFAULT_EVENT_SLUG}&${query}`,
  );
  const sourcesRes = await adminFetch<{ success: boolean; data?: AdminSourceAnalyticsData }>(
    `/admin/analytics/sources?eventSlug=${DEFAULT_EVENT_SLUG}&dimension=source&${query}`,
  );

  if (!regRes.ok || !regRes.json.success || !regRes.json.data) {
    return <p className="text-secondary text-sm">Could not load registration analytics.</p>;
  }

  const data = regRes.json.data;
  const sources =
    sourcesRes.ok && sourcesRes.json.success ? (sourcesRes.json.data?.rows ?? []) : [];

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="font-display-sm text-display-sm font-semibold">Funnel</h2>
        <ol className="space-y-2">
          {data.funnel.map((step, index) => (
            <li key={step.key} className="flex items-center gap-3">
              {index > 0 && <span className="text-on-surface-variant text-xs">↓</span>}
              <div className="border-outline-variant/40 flex flex-1 items-center justify-between rounded-lg border px-4 py-2">
                <span>{step.label}</span>
                <span className="font-semibold">{step.count}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        {Object.entries(data.rates).map(([key, rate]) => (
          <div key={key} className="border-outline-variant/40 rounded-xl border p-4">
            <p className="text-on-surface-variant text-xs">{rate.label}</p>
            <p className="font-display-sm text-display-sm font-semibold">
              {formatRate(rate.value)}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="font-display-sm text-display-sm font-semibold">Registrations by source</h2>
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
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default async function AdminRegistrationAnalyticsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) query.set(k, v);
  }
  if (!query.has("preset")) query.set("preset", "last_7_days");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display-md text-display-md font-bold">Registration analytics</h1>
          <p className="text-on-surface-variant max-w-2xl">
            Aggregate funnel and conversion rates. Confirmed registrations use hub records with
            status <span className="font-mono">confirmed</span>.
          </p>
        </div>
        <Link
          href={`/admin/intelligence/registrations?${query.toString()}`}
          className="text-primary text-sm underline"
        >
          Registration records
        </Link>
      </div>
      <Suspense fallback={<p className="text-sm">Loading filters…</p>}>
        <AnalyticsFilterBar />
      </Suspense>
      <Suspense key={query.toString()} fallback={<p className="text-sm">Loading analytics…</p>}>
        <AnalyticsContent query={query.toString()} />
      </Suspense>
    </div>
  );
}
