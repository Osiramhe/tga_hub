"use client";

import type { CampaignConfig } from "@gah/types";
import Link from "next/link";

import { useAttribution } from "@/components/attribution";
import { useCampaignAttribution } from "@/components/attribution/attribution-provider";
import {
  hasOfficialRegistration,
  isExternalRegistrationUrl,
  resolveOfficialRegistrationUrl,
  resolveRegisterHubHref,
} from "@/lib/campaign/resolve-register-href";
import { trackInviteConversion } from "@/lib/invite/track-conversion";

interface RegisterHubLinkProps {
  className?: string;
  children: React.ReactNode;
}

/** Entry to the hub registration information flow (preserves attribution on internal navigation). */
export function RegisterHubLink({ className, children }: RegisterHubLinkProps) {
  const { withAttribution, trackEvent } = useAttribution();
  const href = withAttribution(resolveRegisterHubHref());

  return (
    <Link
      href={href}
      className={className}
      onClick={() => {
        void trackEvent("register_click", { destination: "hub", step: "information" });
      }}
    >
      {children}
    </Link>
  );
}

interface OfficialRegistrationActionProps {
  config: Pick<CampaignConfig, "registerUrl">;
  className?: string;
  disabled?: boolean;
  children: React.ReactNode;
}

/** Hand-off to the approved external registration system (attribution on URL + click tracking). */
export function OfficialRegistrationAction({
  config,
  className,
  disabled = false,
  children,
}: OfficialRegistrationActionProps) {
  const { withAttribution, trackEvent } = useAttribution();
  const attribution = useCampaignAttribution();
  const officialUrl = resolveOfficialRegistrationUrl(config);
  const ready = hasOfficialRegistration(config);

  if (disabled || !officialUrl || !ready) {
    return (
      <button type="button" disabled className={className}>
        {children}
      </button>
    );
  }

  const target = withAttribution(officialUrl);
  const external = isExternalRegistrationUrl(officialUrl);

  const onHandOff = () => {
    void trackEvent("register_click", {
      destination: external ? "external" : "official_hub",
      step: "official_system",
      utm_source: attribution?.utmSource ?? null,
      utm_medium: attribution?.utmMedium ?? null,
      utm_campaign: attribution?.utmCampaign ?? null,
      utm_content: attribution?.utmContent ?? null,
      campaign_id: attribution?.campaignId ?? null,
    });
    void trackInviteConversion(trackEvent, { action: "register" });
  };

  if (!external) {
    return (
      <Link href={target} className={className} onClick={onHandOff}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={target}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={onHandOff}
    >
      {children}
    </a>
  );
}

/** @deprecated Prefer RegisterHubLink or OfficialRegistrationAction. */
export function RegisterAction({
  href,
  external,
  className,
  disabled = false,
  children,
}: {
  href: string;
  external: boolean;
  className?: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  if (external && !disabled) {
    return (
      <OfficialRegistrationAction
        config={{ registerUrl: href.startsWith("http") ? href : null }}
        className={className}
      >
        {children}
      </OfficialRegistrationAction>
    );
  }

  if (disabled) {
    return (
      <button type="button" disabled className={className}>
        {children}
      </button>
    );
  }

  return <RegisterHubLink className={className}>{children}</RegisterHubLink>;
}
