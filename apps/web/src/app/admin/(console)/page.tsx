import type { AdminDashboardResponse } from "@gah/types";
import { Suspense } from "react";

import { AnalyticsFilterBar } from "@/components/admin/intelligence/analytics-filter-bar";
import { AdminKpiGrid } from "@/components/admin/admin-kpi-grid";
import { AdminTimeseriesChart } from "@/components/admin/admin-timeseries-chart";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";
import { adminFetch } from "@/lib/admin/server-api";

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

async function DashboardContent({ query }: { query: string }) {
  const result = await adminFetch<AdminDashboardResponse>(
    `/admin/dashboard/overview?eventSlug=${DEFAULT_EVENT_SLUG}&${query}`,
  );

  if (!result.ok || !result.json.success || !result.json.data) {
    return (
      <p className="font-body-md text-body-md text-secondary">
        Could not load dashboard metrics. Confirm the API is running and your account has access.
      </p>
    );
  }

  const { summary, timeseries } = result.json.data;
  const eventState = summary.eventState;

  return (
    <>
      <div className="border-outline-variant/40 bg-secondary-container/15 mb-6 rounded-xl border px-4 py-3">
        <p className="font-body-sm text-body-sm text-on-surface-variant">Current event state</p>
        <p className="font-body-md text-body-md text-on-surface font-semibold">
          {eventState.replace(/_/g, " ")}
        </p>
      </div>

      <AdminKpiGrid kpis={summary.kpis} />
      <div className="mt-8">
        <AdminTimeseriesChart points={timeseries} />
      </div>
    </>
  );
}

export default async function AdminDashboardPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) query.set(k, v);
  }
  if (!query.has("preset")) query.set("preset", "last_7_days");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display-md text-display-md text-on-surface font-bold">
          Campaign overview
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-3xl">
          Live metrics from attribution sessions, hub events, confirmed registrations, and invite
          tracking. Times shown in Africa/Lagos where day boundaries apply.
        </p>
      </div>

      <Suspense fallback={<div className="text-on-surface-variant text-sm">Loading filters…</div>}>
        <AnalyticsFilterBar />
      </Suspense>

      <Suspense
        key={query.toString()}
        fallback={
          <p className="font-body-sm text-body-sm text-on-surface-variant">Loading dashboard…</p>
        }
      >
        <DashboardContent query={query.toString()} />
      </Suspense>
    </div>
  );
}
