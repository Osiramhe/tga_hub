import type { AttributionEventType } from "@gah/types";

export class TrackEventDto {
  sessionToken!: string;
  eventType!: AttributionEventType;
  pagePath?: string;
  metadata?: Record<string, unknown>;
}
