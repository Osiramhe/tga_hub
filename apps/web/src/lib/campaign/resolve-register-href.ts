import type { CampaignConfig } from "@gah/types";

import { publicRegistrationUrl } from "@/lib/public-env";

/** Where Register CTAs should point: external provider, or hub register page. */
export function resolveRegisterHref(config: Pick<CampaignConfig, "registerUrl">): string {
  const fromApi = config.registerUrl?.trim();
  if (fromApi) {
    return fromApi.startsWith("http") || fromApi.startsWith("/") ? fromApi : `/${fromApi}`;
  }

  const fromEnv = publicRegistrationUrl();
  if (fromEnv) return fromEnv;

  return "/register";
}

export function hasExternalRegistration(config: Pick<CampaignConfig, "registerUrl">): boolean {
  const href = resolveRegisterHref(config);
  return href.startsWith("http");
}
