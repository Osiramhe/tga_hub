export const ATTRIBUTION_SESSION_TTL_DAYS = 30;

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
