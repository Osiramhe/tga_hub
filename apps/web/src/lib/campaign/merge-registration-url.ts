import type { CampaignConfig } from "@gah/types";

import { env } from "@/env";

/** Apply registration URL from env when the API event has not set registerUrl yet. */
export function mergeRegistrationUrl(config: CampaignConfig): CampaignConfig {
  if (config.registerUrl?.trim()) {
    return config;
  }

  const fromEnv = env.NEXT_PUBLIC_REGISTRATION_URL?.trim();
  if (fromEnv) {
    return {
      ...config,
      registerUrl: fromEnv,
      registrationMode: "EXTERNAL",
    };
  }

  return config;
}
