/** Public analytics events — abstracted from implementation */
export const ANALYTICS_EVENTS = [
  "hub_view",
  "register_click",
  "registration_start",
  "registration_submit",
  "registration_complete",
  "register_start",
  "attend_click",
  "invite_click",
  "invite_started",
  "invite_created",
  "invite_opened",
  "invite_converted",
  "registration_success",
  "whatsapp_share",
  "native_share",
  "copy_link",
  "watch_click",
  "directions_click",
  "live_update_view",
  "notification_opt_in",
  "notification_click",
  "pwa_install",
] as const;

export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[number];
