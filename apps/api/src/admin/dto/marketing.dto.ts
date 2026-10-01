import { MARKETING_CAMPAIGN_STATUSES, TRACKING_LINK_STATUSES } from "@gah/types";
import { z } from "zod";

export const createCampaignSchema = z.object({
  name: z.string().trim().min(1).max(200),
  slug: z.string().trim().max(80).optional(),
  description: z.string().max(5000).optional().nullable(),
  status: z.enum(MARKETING_CAMPAIGN_STATUSES).optional(),
  eventId: z.string().optional().nullable(),
  startsAt: z.string().datetime().optional().nullable(),
  endsAt: z.string().datetime().optional().nullable(),
});

export const createSourceSchema = z.object({
  name: z.string().trim().min(1).max(120),
  code: z.string().trim().max(80).optional(),
  description: z.string().max(500).optional().nullable(),
  status: z.string().max(32).optional(),
  sortOrder: z.number().int().optional(),
});

export const createChannelSchema = createSourceSchema;

export const createPartnerSchema = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().max(5000).optional().nullable(),
  contactEmail: z.string().email().optional().nullable(),
  contactPhone: z.string().max(40).optional().nullable(),
  status: z.string().max(32).optional(),
});

export const createAssetSchema = z.object({
  marketingCampaignId: z.string().min(1),
  name: z.string().trim().min(1).max(200),
  assetType: z.string().trim().min(1).max(80),
  destinationUrl: z.string().max(2048).optional().nullable(),
  status: z.string().max(32).optional(),
  sourceId: z.string().optional().nullable(),
  channelId: z.string().optional().nullable(),
  mediaPartnerId: z.string().optional().nullable(),
  startsAt: z.string().datetime().optional().nullable(),
  endsAt: z.string().datetime().optional().nullable(),
});

export const createLinkSchema = z.object({
  marketingCampaignId: z.string().min(1),
  name: z.string().trim().max(200).optional(),
  slug: z.string().trim().max(80).optional(),
  destinationUrl: z.string().trim().min(1).max(2048),
  sourceId: z.string().optional().nullable(),
  channelId: z.string().optional().nullable(),
  mediaPartnerId: z.string().optional().nullable(),
  campaignAssetId: z.string().optional().nullable(),
  utmSource: z.string().max(200).optional().nullable(),
  utmMedium: z.string().max(200).optional().nullable(),
  utmCampaign: z.string().max(200).optional().nullable(),
  utmContent: z.string().max(200).optional().nullable(),
});

export const updateLinkStatusSchema = z.object({
  status: z.enum(TRACKING_LINK_STATUSES),
});

export const createQrSchema = z.object({
  name: z.string().trim().min(1).max(200),
  trackingLinkId: z.string().min(1),
});

export type CreateCampaignDto = z.infer<typeof createCampaignSchema>;
export type CreateSourceDto = z.infer<typeof createSourceSchema>;
export type CreateChannelDto = z.infer<typeof createChannelSchema>;
export type CreatePartnerDto = z.infer<typeof createPartnerSchema>;
export type CreateAssetDto = z.infer<typeof createAssetSchema>;
export type CreateLinkDto = z.infer<typeof createLinkSchema>;
export type UpdateLinkStatusDto = z.infer<typeof updateLinkStatusSchema>;
export type CreateQrDto = z.infer<typeof createQrSchema>;
