import type { CampaignConfig, RegistrationMode } from "@gah/types";

import { resolveOfficialRegistrationUrl } from "@/lib/campaign/resolve-register-href";

export function getRegistrationMode(config: CampaignConfig): RegistrationMode {
  if (config.registrationMode === "EXTERNAL" && resolveOfficialRegistrationUrl(config)) {
    return "EXTERNAL";
  }
  return "HUB";
}

export function isRegistrationOpen(config: CampaignConfig): boolean {
  return config.registrationActive !== false;
}
