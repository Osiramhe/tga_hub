import { z } from "zod";

export const PROGRAMME_LIFECYCLE = ["UPCOMING", "LIVE", "COMPLETED", "CANCELLED"] as const;
export const CONTENT_VISIBILITY = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export const createProgrammeItemSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(5000).optional().nullable(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime().optional().nullable(),
  speaker: z.string().max(200).optional().nullable(),
  location: z.string().max(200).optional().nullable(),
  status: z.enum(PROGRAMME_LIFECYCLE).optional(),
  visibility: z.enum(CONTENT_VISIBILITY).optional(),
  guestId: z.string().max(64).optional().nullable(),
  sortOrder: z.number().int().min(0).optional(),
});

export const updateProgrammeItemSchema = createProgrammeItemSchema.partial();

export const reorderProgrammeSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        sortOrder: z.number().int().min(0),
      }),
    )
    .min(1)
    .max(200),
});

export type CreateProgrammeItemDto = z.infer<typeof createProgrammeItemSchema>;
export type UpdateProgrammeItemDto = z.infer<typeof updateProgrammeItemSchema>;
export type ReorderProgrammeDto = z.infer<typeof reorderProgrammeSchema>;
