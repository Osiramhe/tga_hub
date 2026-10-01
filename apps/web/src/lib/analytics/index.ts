import type { AttributionEventType } from "@gah/types";

import type { AnalyticsEvent } from "./events";

const ATTRIBUTION_MAP: Partial<Record<AnalyticsEvent, AttributionEventType>> = {
  hub_view: "visit",
  register_click: "register_click",
  registration_start: "registration_start",
  registration_submit: "registration_submit",
  registration_complete: "registration_complete",
  register_start: "register_click",
  attend_click: "register_click",
  whatsapp_share: "whatsapp_share",
  native_share: "native_share",
  copy_link: "copy_link",
  watch_click: "watch_click",
  directions_click: "directions",
  notification_opt_in: "notification_subscription",
  invite_started: "invite_started",
  invite_created: "invite_created",
  invite_opened: "invite_opened",
  invite_converted: "invite_converted",
  registration_success: "registration_success",
  invite_click: "invite_created",
};

export interface AnalyticsMetadata {
  [key: string]: unknown;
}

type TrackFn = (event: AttributionEventType, metadata?: Record<string, unknown>) => Promise<void>;

let trackAttribution: TrackFn | null = null;

/** Wire attribution tracking from client provider */
export function bindAnalyticsTracker(fn: TrackFn): void {
  trackAttribution = fn;
}

/** Track a public analytics event */
export async function trackAnalytics(
  event: AnalyticsEvent,
  metadata?: AnalyticsMetadata,
): Promise<void> {
  const mapped = ATTRIBUTION_MAP[event];

  if (mapped && trackAttribution) {
    await trackAttribution(mapped, { analyticsEvent: event, ...metadata });
    return;
  }

  if (process.env.NODE_ENV === "development") {
    console.debug("[analytics]", event, metadata);
  }
}
