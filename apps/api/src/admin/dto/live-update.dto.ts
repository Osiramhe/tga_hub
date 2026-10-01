import { z } from "zod";

export const LIVE_UPDATE_TYPES = [
  "ANNOUNCEMENT",
  "PROGRAMME",
  "SPEAKER",
  "LOCATION",
  "LOGISTICS",
  "REMINDER",
  "URGENT",
] as const;

export const LIVE_UPDATE_STATUS = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export const createLiveUpdateSchema = z.object({
  title: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(5000),
  type: z.enum(LIVE_UPDATE_TYPES).optional(),
  priority: z.number().int().min(0).max(100).optional(),
  expiresAt: z.string().datetime().optional().nullable(),
});

export const updateLiveUpdateSchema = createLiveUpdateSchema.partial();

export type CreateLiveUpdateDto = z.infer<typeof createLiveUpdateSchema>;
export type UpdateLiveUpdateDto = z.infer<typeof updateLiveUpdateSchema>;
