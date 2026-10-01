import type { AdminRoleCode } from "@gah/types";

export type AdminSessionUser = {
  id: string;
  email: string;
  displayName: string | null;
  roles: AdminRoleCode[];
};

export function adminCanAccess(user: AdminSessionUser | null, minRole: AdminRoleCode): boolean {
  if (!user?.roles?.length) return false;
  if (user.roles.includes("TECHNICAL_SUPER_ADMIN")) return true;
  if (minRole === "DASHBOARD_VIEWER") return true;
  if (minRole === "TECHNICAL_OPERATOR") {
    return user.roles.includes("TECHNICAL_OPERATOR");
  }
  return user.roles.includes("TECHNICAL_SUPER_ADMIN");
}
