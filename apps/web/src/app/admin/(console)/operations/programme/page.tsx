import { ProgrammeOpsPanel, type ProgrammeRow } from "@/components/admin/ops/programme-ops-panel";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";
import { adminCanAccess } from "@/lib/admin/rbac";
import { adminFetch, getAdminSession } from "@/lib/admin/server-api";

export default async function AdminProgrammePage() {
  const user = await getAdminSession();
  const canEdit = adminCanAccess(user, "TECHNICAL_OPERATOR");
  const result = await adminFetch<{ success: boolean; data?: ProgrammeRow[] }>(
    `/admin/programme/${DEFAULT_EVENT_SLUG}`,
  );
  const items = result.ok && result.json.success && result.json.data ? result.json.data : [];

  return (
    <div className="space-y-4">
      <h1 className="font-display-md text-display-md font-bold">Programme</h1>
      <p className="text-on-surface-variant max-w-2xl">
        Manage session schedule, lifecycle status, and publish state. Only published items appear on
        the public Hub.
      </p>
      {!canEdit && (
        <p className="text-on-surface-variant text-sm">
          Read-only (Dashboard Viewer). Operators can edit programme items.
        </p>
      )}
      <ProgrammeOpsPanel initial={items} canEdit={canEdit} />
    </div>
  );
}
