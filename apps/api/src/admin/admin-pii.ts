import type { RoleCode } from "../auth/auth.types";

export type RegistrationPiiAccess = "none" | "operator" | "super";

export function registrationPiiAccess(roles: RoleCode[]): RegistrationPiiAccess {
  if (roles.includes("TECHNICAL_SUPER_ADMIN")) return "super";
  if (roles.includes("TECHNICAL_OPERATOR")) return "operator";
  return "none";
}

export function canListRegistrationsWithPii(access: RegistrationPiiAccess): boolean {
  return access === "operator" || access === "super";
}

export function canExportRegistrations(access: RegistrationPiiAccess): boolean {
  return access === "operator" || access === "super";
}
