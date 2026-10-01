import { ATTENDANCE_MODES } from "@gah/types";
import { z } from "zod";

export const submitRegistrationSchema = z.object({
  eventSlug: z.string().min(1).max(120),
  fullName: z.string().trim().min(2).max(120),
  attendanceMode: z.enum(ATTENDANCE_MODES),
  inviteCode: z.string().trim().min(1).max(32).optional().nullable(),
  referrerId: z.string().trim().min(1).max(120).optional().nullable(),
  trackingLinkId: z.string().trim().min(1).max(64).optional().nullable(),
  phoneCountryCode: z.string().trim().min(1).max(8),
  phoneNational: z.string().trim().min(7).max(20),
  email: z.string().email().max(254).optional().nullable(),
  state: z.string().max(120).optional().nullable(),
  city: z.string().max(120).optional().nullable(),
  selfReportedSource: z.string().max(120).optional().nullable(),
  sessionId: z.string().max(120).optional().nullable(),
  visitorId: z.string().max(120).optional().nullable(),
  utmSource: z.string().max(200).optional().nullable(),
  utmMedium: z.string().max(200).optional().nullable(),
  utmCampaign: z.string().max(200).optional().nullable(),
  utmContent: z.string().max(200).optional().nullable(),
  utmTerm: z.string().max(200).optional().nullable(),
  campaignId: z.string().max(200).optional().nullable(),
  mediaPartnerId: z.string().max(200).optional().nullable(),
  campaignAssetId: z.string().max(200).optional().nullable(),
  channel: z.string().max(200).optional().nullable(),
  source: z.string().max(200).optional().nullable(),
});

export type SubmitRegistrationDto = z.infer<typeof submitRegistrationSchema>;
