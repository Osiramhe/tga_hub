import type { CampaignApiResponse } from "@gah/types";
import { redirect } from "next/navigation";

import { EventSettingsPanel } from "@/components/admin/event-settings-panel";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";
import { adminCanAccess } from "@/lib/admin/rbac";
import { adminFetch, getAdminSession } from "@/lib/admin/server-api";

export default async function AdminEventOperationsPage() {
  const user = await getAdminSession();
  if (!adminCanAccess(user, "TECHNICAL_OPERATOR")) {
    redirect("/admin");
  }

  const result = await adminFetch<CampaignApiResponse>(`/admin/event/${DEFAULT_EVENT_SLUG}`);
  if (!result.ok || !result.json.success || !result.json.data) {
    return (
      <p className="font-body-md text-body-md text-secondary">
        Could not load event configuration.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display-md text-display-md text-on-surface font-bold">
          Event operations
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-2">
          Update public Hub event state and registration settings. Changes are audited on the API.
        </p>
      </div>
      <EventSettingsPanel initial={result.json.data} slug={DEFAULT_EVENT_SLUG} />
    </div>
  );
}
