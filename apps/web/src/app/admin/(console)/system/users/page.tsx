import type { AdminUsersListResponse } from "@gah/types";
import { redirect } from "next/navigation";

import { adminCanAccess } from "@/lib/admin/rbac";
import { adminFetch, getAdminSession } from "@/lib/admin/server-api";

export default async function AdminUsersPage() {
  const user = await getAdminSession();
  if (!adminCanAccess(user, "TECHNICAL_SUPER_ADMIN")) {
    redirect("/admin");
  }

  const result = await adminFetch<AdminUsersListResponse>("/admin/users");
  const users = result.ok && result.json.success && result.json.data ? result.json.data : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display-md text-display-md text-on-surface font-bold">Admin users</h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-2">
          Super Admins can create and deactivate operator accounts. Passwords are never shown here.
        </p>
      </div>

      <div className="border-outline-variant/40 overflow-hidden rounded-2xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container-high font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last login</th>
            </tr>
          </thead>
          <tbody>
            {users.map((row) => (
              <tr key={row.id} className="border-outline-variant/30 border-t">
                <td className="text-on-surface px-4 py-3">{row.displayName ?? "—"}</td>
                <td className="text-on-surface px-4 py-3">{row.email}</td>
                <td className="text-on-surface px-4 py-3">{row.roles.join(", ")}</td>
                <td className="text-on-surface px-4 py-3">
                  {row.isActive ? "Active" : "Inactive"}
                </td>
                <td className="text-on-surface-variant px-4 py-3">
                  {row.lastLoginAt
                    ? new Date(row.lastLoginAt).toLocaleString("en-NG", {
                        timeZone: "Africa/Lagos",
                      })
                    : "Never"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="font-body-sm text-body-sm text-on-surface-variant">
        User creation UI is API-ready; use Super Admin API or seed accounts in development until the
        create form ships in Phase 2.
      </p>
    </div>
  );
}
