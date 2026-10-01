import { SetMetadata } from "@nestjs/common";

import type { RoleCode } from "../auth.types";

export const ROLES_KEY = "roles";

/** User must have at least one of the listed roles. */
export const Roles = (...roles: RoleCode[]) => SetMetadata(ROLES_KEY, roles);
