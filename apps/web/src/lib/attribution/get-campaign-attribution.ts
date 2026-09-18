import type { CampaignAttribution } from "@gah/types";
import { cookies } from "next/headers";

import { env } from "@/env";

import { ATTRIBUTION_COOKIE_NAME } from "./constants";

/**
 * Server-side helper — reads the HTTP-only session cookie and loads
 * attribution from the database via the API.
 */
export async function getCampaignAttribution(): Promise<CampaignAttribution | null> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(ATTRIBUTION_COOKIE_NAME)?.value;

  if (!sessionToken) return null;

  try {
    const response = await fetch(
      `${env.NEXT_PUBLIC_API_URL}/attribution/sessions/${sessionToken}`,
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
      },
    );

    if (!response.ok) return null;

    const json = (await response.json()) as { success: boolean; data?: CampaignAttribution };
    return json.success && json.data ? json.data : null;
  } catch {
    return null;
  }
}
