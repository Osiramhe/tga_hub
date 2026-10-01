import { ADMIN_ROLE_CODES } from "@gah/types";
import { z } from "zod";

export const createAdminUserSchema = z.object({
  email: z.string().email().max(254),
  displayName: z.string().trim().max(120).optional(),
  password: z.string().min(12).max(128),
  role: z.enum(ADMIN_ROLE_CODES),
});

export const updateAdminUserSchema = z.object({
  displayName: z.string().trim().max(120).optional().nullable(),
  password: z.string().min(12).max(128).optional(),
  role: z.enum(ADMIN_ROLE_CODES).optional(),
  isActive: z.boolean().optional(),
});

export type CreateAdminUserDto = z.infer<typeof createAdminUserSchema>;
export type UpdateAdminUserDto = z.infer<typeof updateAdminUserSchema>;
