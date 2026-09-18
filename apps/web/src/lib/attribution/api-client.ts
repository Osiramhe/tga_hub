import type {
  AttributionSessionResponse,
  CampaignAttribution,
  CaptureAttributionInput,
  TrackAttributionEventInput,
} from "@gah/types";

import { env } from "@/env";

const API = env.NEXT_PUBLIC_API_URL;

export async function captureAttributionSession(
  input: CaptureAttributionInput & { sessionToken?: string },
): Promise<CampaignAttribution> {
  const response = await fetch(`${API}/attribution/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      sessionToken: input.sessionToken,
      utmSource: input.utmSource,
      utmMedium: input.utmMedium,
      utmCampaign: input.utmCampaign,
      utmContent: input.utmContent,
      utmTerm: input.utmTerm,
      campaignId: input.campaignId,
      qrId: input.qrId,
      landingPath: input.landingPath,
      userAgent: input.userAgent,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to capture attribution session (${response.status})`);
  }

  const json = (await response.json()) as AttributionSessionResponse;
  return json.data;
}

export async function trackAttributionEvent(
  sessionToken: string,
  input: TrackAttributionEventInput,
): Promise<void> {
  await fetch(`${API}/attribution/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      sessionToken,
      eventType: input.eventType,
      pagePath: input.pagePath,
      metadata: input.metadata,
    }),
  });
}
