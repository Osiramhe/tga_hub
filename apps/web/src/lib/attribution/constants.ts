/** HTTP-only cookie storing the attribution session token */
export const ATTRIBUTION_COOKIE_NAME = "gah_attr_session";

/** 30 days in seconds */
export const ATTRIBUTION_COOKIE_MAX_AGE = 30 * 24 * 60 * 60;

export const ATTRIBUTION_QUERY_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "campaign_id",
  "qr_id",
] as const;
