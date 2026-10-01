import { z } from "zod";

import { CONTENT_VISIBILITY } from "./programme.dto";

export const createGuestSchema = z.object({
  name: z.string().trim().min(1).max(200),
  title: z.string().max(200).optional().nullable(),
  role: z.string().max(200).optional().nullable(),
  bio: z.string().max(5000).optional().nullable(),
  imageUrl: z.string().max(2048).optional().nullable(),
  isFeatured: z.boolean().optional(),
  visibility: z.enum(CONTENT_VISIBILITY).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const updateGuestSchema = createGuestSchema.partial();

export const reorderGuestsSchema = z.object({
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

export type CreateGuestDto = z.infer<typeof createGuestSchema>;
export type UpdateGuestDto = z.infer<typeof updateGuestSchema>;
export type ReorderGuestsDto = z.infer<typeof reorderGuestsSchema>;
