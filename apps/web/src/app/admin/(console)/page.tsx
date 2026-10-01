import type { AdminDashboardResponse, AdminDatePreset } from "@gah/types";
import { Suspense } from "react";

import { AdminDatePresetLinks } from "@/components/admin/admin-date-preset-links";
import { AdminKpiGrid } from "@/components/admin/admin-kpi-grid";
import { AdminTimeseriesChart } from "@/components/admin/admin-timeseries-chart";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";
import { adminFetch } from "@/lib/admin/server-api";

interface PageProps {
  searchParams: Promise<{ preset?: string }>;
}

async function DashboardContent({ preset }: { preset: AdminDatePreset }) {
  const query = new URLSearchParams({
    eventSlug: DEFAULT_EVENT_SLUG,
    preset,
  });

  const result = await adminFetch<AdminDashboardResponse>(
    `/admin/dashboard/overview?${query.toString()}`,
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
  const preset = (params.preset as AdminDatePreset | undefined) ?? "last_7_days";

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

      <Suspense
        fallback={
          <div className="font-body-sm text-body-sm text-on-surface-variant">Loading filters…</div>
        }
      >
        <AdminDatePresetLinks />
      </Suspense>

      <Suspense
        key={preset}
        fallback={
          <p className="font-body-sm text-body-sm text-on-surface-variant">Loading dashboard…</p>
        }
      >
        <DashboardContent preset={preset} />
      </Suspense>
    </div>
  );
}
