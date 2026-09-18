import type { HomepageApiResponse, HomepageEventDto } from "@gah/types";

import { env } from "@/env";

import { fallbackHomepage } from "./fallback-homepage";

const EVENT_SLUG = "general-assembly-2026";

export async function getHomepageEvent(): Promise<HomepageEventDto> {
  const url = `${env.NEXT_PUBLIC_API_URL}/public/homepage/${EVENT_SLUG}`;

  try {
    const response = await fetch(url, {
      next: { revalidate: 60 },
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`Homepage API returned ${response.status}`);
    }

    const json = (await response.json()) as HomepageApiResponse;

    if (!json.success || !json.data) {
      throw new Error("Invalid homepage API response");
    }

    return json.data;
  } catch {
    return fallbackHomepage;
  }
}
