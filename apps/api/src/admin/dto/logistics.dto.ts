import { z } from "zod";

import { CONTENT_VISIBILITY } from "./programme.dto";

export const updateLogisticsSchema = z.object({
  venueName: z.string().max(200).optional(),
  venueAddress: z.string().max(500).optional(),
  venueCity: z.string().max(120).optional(),
  venueCountry: z.string().max(120).optional(),
  directionsUrl: z.string().max(2048).optional().nullable(),
  mapEmbedUrl: z.string().max(5000).optional().nullable(),
  parkingInformation: z.string().max(5000).optional().nullable(),
  entranceInformation: z.string().max(5000).optional().nullable(),
  transportInformation: z.string().max(5000).optional().nullable(),
  arrivalInformation: z.string().max(5000).optional().nullable(),
  additionalInformation: z.string().max(5000).optional().nullable(),
});

export const upsertFaqSchema = z.object({
  id: z.string().optional(),
  question: z.string().trim().min(1).max(500),
  answer: z.string().trim().min(1).max(5000),
  visibility: z.enum(CONTENT_VISIBILITY).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export type UpdateLogisticsDto = z.infer<typeof updateLogisticsSchema>;
export type UpsertFaqDto = z.infer<typeof upsertFaqSchema>;
