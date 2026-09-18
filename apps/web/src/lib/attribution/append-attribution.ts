import type { CampaignAttribution } from "@gah/types";

/**
 * Appends campaign attribution params to a URL for downstream tracking.
 */
export function appendAttributionToUrl(
  url: string,
  attribution: CampaignAttribution | null | undefined,
): string {
  if (!attribution) return url;

  try {
    const isRelative = url.startsWith("/") || url.startsWith("#");
    const base = isRelative ? "http://local.placeholder" : undefined;
    const parsed = new URL(url, base);

    const params: Record<string, string | null> = {
      utm_source: attribution.utmSource,
      utm_medium: attribution.utmMedium,
      utm_campaign: attribution.utmCampaign,
      utm_content: attribution.utmContent,
      utm_term: attribution.utmTerm,
      campaign_id: attribution.campaignId,
      qr_id: attribution.qrId,
      gah_sid: attribution.sessionId,
    };

    for (const [key, value] of Object.entries(params)) {
      if (value) parsed.searchParams.set(key, value);
    }

    if (isRelative) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }

    return parsed.toString();
  } catch {
    return url;
  }
}
