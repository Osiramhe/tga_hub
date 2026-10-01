import type { CampaignApiResponse, CampaignConfig } from "@gah/types";

import { campaignConfig2026 } from "@/config/campaign-2026";
import { env } from "@/env";

const EVENT_SLUG = "general-assembly-2026";

export async function getCampaignConfig(): Promise<CampaignConfig> {
  const url = `${env.NEXT_PUBLIC_API_URL}/public/campaign/${EVENT_SLUG}`;

  try {
    const response = await fetch(url, {
      next: { revalidate: 30 },
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`Campaign API returned ${response.status}`);
    }

    const json = (await response.json()) as CampaignApiResponse;
    if (!json.success || !json.data) {
      throw new Error("Invalid campaign API response");
    }

    return json.data;
  } catch {
    return campaignConfig2026;
  }
}
