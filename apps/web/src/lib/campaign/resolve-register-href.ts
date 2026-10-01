import type { CampaignConfig } from "@gah/types";

import { publicRegistrationUrl } from "@/lib/public-env";

/** Hub registration information page (entry point for all Register CTAs). */
export const REGISTER_HUB_PATH = "/register";

export const DEFAULT_REGISTRATION_SUCCESS_PATH = "/register/success";

function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("http") || trimmed.startsWith("/")) return trimmed;
  return `/${trimmed}`;
}

/** Primary nav CTAs — always the hub registration flow first. */
export function resolveRegisterHubHref(): string {
  return REGISTER_HUB_PATH;
}

/** Approved external General Assembly registration system URL, if configured. */
export function resolveOfficialRegistrationUrl(
  config: Pick<CampaignConfig, "registerUrl">,
): string | null {
  const fromApi = config.registerUrl?.trim();
  if (fromApi) return normalizeExternalUrl(fromApi);

  const fromEnv = publicRegistrationUrl();
  if (fromEnv) return fromEnv;

  return null;
}

export function isExternalRegistrationUrl(url: string): boolean {
  return url.startsWith("http");
}

export function hasOfficialRegistration(config: Pick<CampaignConfig, "registerUrl">): boolean {
  return Boolean(resolveOfficialRegistrationUrl(config));
}

/** Where the official provider should send users after successful registration. */
export function resolveRegistrationSuccessPath(
  config: Pick<CampaignConfig, "registrationSuccessRedirectUrl">,
): string {
  const configured = config.registrationSuccessRedirectUrl?.trim();
  if (configured) {
    return configured.startsWith("http")
      ? configured
      : configured.startsWith("/")
        ? configured
        : `/${configured}`;
  }
  return DEFAULT_REGISTRATION_SUCCESS_PATH;
}

/** @deprecated Use resolveRegisterHubHref or resolveOfficialRegistrationUrl. */
export function resolveRegisterHref(config: Pick<CampaignConfig, "registerUrl">): string {
  return resolveOfficialRegistrationUrl(config) ?? REGISTER_HUB_PATH;
}

/** @deprecated Use hasOfficialRegistration. */
export function hasExternalRegistration(config: Pick<CampaignConfig, "registerUrl">): boolean {
  const url = resolveOfficialRegistrationUrl(config);
  return Boolean(url && isExternalRegistrationUrl(url));
}
