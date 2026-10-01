import type { AuthUser, RoleCode } from "./auth.types";

export function userHasAnyRole(user: AuthUser | undefined, required: RoleCode[]): boolean {
  if (!user?.roles?.length || !required.length) {
    return false;
  }

  if (user.roles.includes("TECHNICAL_SUPER_ADMIN")) {
    return true;
  }

  return required.some((role) => {
    if (role === "DASHBOARD_VIEWER") {
      return user.roles.some((r) =>
        ["DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN"].includes(r),
      );
    }
    if (role === "TECHNICAL_OPERATOR") {
      return user.roles.includes("TECHNICAL_OPERATOR");
    }
    if (role === "TECHNICAL_SUPER_ADMIN") {
      return user.roles.includes("TECHNICAL_SUPER_ADMIN");
    }
    return user.roles.includes(role);
  });
}
