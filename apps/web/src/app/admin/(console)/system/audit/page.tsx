import type { AdminAuditListResponse } from "@gah/types";
import { redirect } from "next/navigation";

import { adminCanAccess } from "@/lib/admin/rbac";
import { adminFetch, getAdminSession } from "@/lib/admin/server-api";

export default async function AdminAuditPage() {
  const user = await getAdminSession();
  if (!adminCanAccess(user, "TECHNICAL_OPERATOR")) {
    redirect("/admin");
  }

  const result = await adminFetch<AdminAuditListResponse>("/admin/audit?page=1&pageSize=50");
  const rows = result.ok && result.json.success && result.json.data ? result.json.data.items : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display-md text-display-md text-on-surface font-bold">Audit logs</h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-2">
          Append-only record of privileged admin actions (logins, event changes, user management).
        </p>
      </div>

      <div className="border-outline-variant/40 overflow-hidden rounded-2xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container-high font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Resource</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="font-body-sm text-body-sm text-on-surface-variant px-4 py-8"
                >
                  No audit entries yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-outline-variant/30 border-t">
                  <td className="text-on-surface whitespace-nowrap px-4 py-3">
                    {new Date(row.createdAt).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })}
                  </td>
                  <td className="text-on-surface px-4 py-3">{row.actorEmail ?? "—"}</td>
                  <td className="text-on-surface px-4 py-3">{row.action}</td>
                  <td className="text-on-surface-variant px-4 py-3">
                    {row.resource}
                    {row.resourceId ? ` · ${row.resourceId.slice(0, 8)}…` : ""}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
