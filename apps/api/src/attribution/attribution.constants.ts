export const ATTRIBUTION_SESSION_TTL_DAYS = 30;

export const ATTRIBUTION_EVENT_TYPES = [
  "visit",
  "register_click",
  "watch_click",
  "directions",
  "whatsapp_share",
  "native_share",
  "copy_link",
  "notification_subscription",
] as const;

export type AttributionEventType = (typeof ATTRIBUTION_EVENT_TYPES)[number];
