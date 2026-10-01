export const ROLE_CODES = [
  "DASHBOARD_VIEWER",
  "TECHNICAL_OPERATOR",
  "TECHNICAL_SUPER_ADMIN",
] as const;

export type RoleCode = (typeof ROLE_CODES)[number];

export const ROLE_RANK: Record<RoleCode, number> = {
  DASHBOARD_VIEWER: 1,
  TECHNICAL_OPERATOR: 2,
  TECHNICAL_SUPER_ADMIN: 3,
};

export type AuthUser = {
  id: string;
  email: string;
  displayName: string | null;
  roles: RoleCode[];
};

export type JwtPayload = {
  sub: string;
  email: string;
  roles: RoleCode[];
};
