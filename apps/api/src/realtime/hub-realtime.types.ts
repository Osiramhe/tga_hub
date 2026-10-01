export type HubRealtimeEventType =
  | "event_state_changed"
  | "live_update_published"
  | "live_update_archived"
  | "programme_changed"
  | "guests_changed"
  | "logistics_changed";

export interface HubRealtimeMessage {
  type: HubRealtimeEventType;
  eventSlug: string;
  timestamp: string;
  payload?: Record<string, unknown>;
}

export function hubChannel(eventSlug: string): string {
  return `gah:hub:${eventSlug}`;
}
