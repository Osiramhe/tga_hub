import {
  LiveUpdatesOpsPanel,
  type LiveUpdateRow,
} from "@/components/admin/ops/live-updates-ops-panel";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";
import { adminCanAccess } from "@/lib/admin/rbac";
import { adminFetch, getAdminSession } from "@/lib/admin/server-api";

export default async function AdminLiveUpdatesPage() {
  const user = await getAdminSession();
  const canEdit = adminCanAccess(user, "TECHNICAL_OPERATOR");
  const result = await adminFetch<{ success: boolean; data?: LiveUpdateRow[] }>(
    `/admin/live-updates/${DEFAULT_EVENT_SLUG}`,
  );
  const items = result.ok && result.json.success && result.json.data ? result.json.data : [];

  return (
    <div className="space-y-4">
      <h1 className="font-display-md text-display-md font-bold">Live updates</h1>
      <p className="text-on-surface-variant max-w-2xl">
        Draft updates stay private until you publish. Published updates appear on the Hub and
        broadcast over SSE when Redis is available.
      </p>
      <LiveUpdatesOpsPanel initial={items} canEdit={canEdit} />
    </div>
  );
}
