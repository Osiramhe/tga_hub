/** Campaign attribution parameters (first-touch) */
export interface CampaignAttribution {
  sessionId: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  utmTerm: string | null;
  campaignId: string | null;
  qrId: string | null;
  trackingLinkId: string | null;
  sourceId: string | null;
  channelId: string | null;
  mediaPartnerId: string | null;
  campaignAssetId: string | null;
  capturedAt: string;
  expiresAt: string;
}

export const ATTRIBUTION_EVENT_TYPES = [
  "visit",
  "register_click",
  "registration_start",
  "registration_submit",
  "registration_complete",
  "watch_click",
  "directions",
  "whatsapp_share",
  "native_share",
  "copy_link",
  "notification_subscription",
  "invite_started",
  "invite_created",
  "invite_opened",
  "invite_converted",
  "registration_success",
  "trackable_link_open",
] as const;

export type AttributionEventType = (typeof ATTRIBUTION_EVENT_TYPES)[number];

export interface CaptureAttributionInput {
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
  utmTerm?: string | null;
  campaignId?: string | null;
  qrId?: string | null;
  trackingLinkId?: string | null;
  sourceId?: string | null;
  channelId?: string | null;
  mediaPartnerId?: string | null;
  campaignAssetId?: string | null;
  landingPath?: string | null;
  userAgent?: string | null;
}

export interface TrackAttributionEventInput {
  eventType: AttributionEventType;
  pagePath?: string | null;
  metadata?: Record<string, unknown> | null;
}

export interface AttributionSessionResponse {
  success: boolean;
  data: CampaignAttribution;
}
