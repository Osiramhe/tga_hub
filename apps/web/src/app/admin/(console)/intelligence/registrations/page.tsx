import Link from "next/link";
import { Suspense } from "react";

import { AnalyticsFilterBar } from "@/components/admin/intelligence/analytics-filter-bar";
import { RegistrationsAdminPanel } from "@/components/admin/intelligence/registrations-admin-panel";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";
import { adminCanAccess } from "@/lib/admin/rbac";
import { adminFetch, getAdminSession } from "@/lib/admin/server-api";
import type { AdminRegistrationListData } from "@gah/types";

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

async function RecordsContent({ query }: { query: string }) {
  const user = await getAdminSession();
  const canEdit = adminCanAccess(user, "TECHNICAL_OPERATOR");

  if (!canEdit) {
    return (
      <div className="border-outline-variant/40 space-y-3 rounded-xl border p-4">
        <p className="text-on-surface-variant text-sm">
          Attendee records contain personal information. Dashboard Viewers can use{" "}
          <Link
            href="/admin/intelligence/registrations/analytics"
            className="text-primary underline"
          >
            registration analytics
          </Link>{" "}
          for aggregate funnel metrics without PII.
        </p>
      </div>
    );
  }

  const result = await adminFetch<{ success: boolean; data?: AdminRegistrationListData }>(
    `/admin/registrations?eventSlug=${DEFAULT_EVENT_SLUG}&${query}`,
  );

  if (!result.ok || !result.json.success || !result.json.data) {
    return <p className="text-secondary text-sm">Could not load registrations.</p>;
  }

  const data = result.json.data;

  return (
    <RegistrationsAdminPanel
      initialItems={data.items}
      total={data.total}
      page={data.page}
      pageSize={data.pageSize}
      canExport
    />
  );
}

export default async function AdminRegistrationsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) query.set(k, v);
  }
  if (!query.has("preset")) query.set("preset", "last_7_days");
  if (!query.has("page")) query.set("page", "1");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display-md text-display-md font-bold">Registrations</h1>
          <p className="text-on-surface-variant max-w-2xl">
            Search and export confirmed hub registrations. Filters align with campaign attribution.
          </p>
        </div>
        <Link
          href={`/admin/intelligence/registrations/analytics?${query.toString()}`}
          className="text-primary text-sm underline"
        >
          Funnel analytics
        </Link>
      </div>
      <Suspense fallback={<p className="text-sm">Loading filters…</p>}>
        <AnalyticsFilterBar />
      </Suspense>
      <Suspense key={query.toString()} fallback={<p className="text-sm">Loading records…</p>}>
        <RecordsContent query={query.toString()} />
      </Suspense>
    </div>
  );
}
