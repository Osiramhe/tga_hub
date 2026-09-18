import type { CaptureAttributionInput } from "@gah/types";

export function parseAttributionFromSearchParams(
  params: URLSearchParams,
): CaptureAttributionInput | null {
  const payload: CaptureAttributionInput = {
    utmSource: params.get("utm_source"),
    utmMedium: params.get("utm_medium"),
    utmCampaign: params.get("utm_campaign"),
    utmContent: params.get("utm_content"),
    utmTerm: params.get("utm_term"),
    campaignId: params.get("campaign_id"),
    qrId: params.get("qr_id"),
  };

  const hasValue = Object.values(payload).some(Boolean);
  return hasValue ? payload : null;
}

export function parseAttributionFromRequest(
  searchParams: Record<string, string | string[] | undefined>,
): CaptureAttributionInput | null {
  const get = (key: string) => {
    const value = searchParams[key];
    return Array.isArray(value) ? value[0] : value;
  };

  const payload: CaptureAttributionInput = {
    utmSource: get("utm_source") ?? null,
    utmMedium: get("utm_medium") ?? null,
    utmCampaign: get("utm_campaign") ?? null,
    utmContent: get("utm_content") ?? null,
    utmTerm: get("utm_term") ?? null,
    campaignId: get("campaign_id") ?? null,
    qrId: get("qr_id") ?? null,
  };

  const hasValue = Object.values(payload).some(Boolean);
  return hasValue ? payload : null;
}
