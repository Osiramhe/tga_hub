"use client";

import type { CampaignConfig } from "@gah/types";
import { useEffect, useRef } from "react";

import { useAttribution } from "@/components/attribution";
import { MaterialIcon } from "@/components/stitch/icon";
import { trackAnalytics } from "@/lib/analytics";
import { resolveOfficialRegistrationUrl } from "@/lib/campaign/resolve-register-href";
import { trackInviteConversion } from "@/lib/invite/track-conversion";

interface ExternalRegistrationRedirectProps {
  config: CampaignConfig;
}

export function ExternalRegistrationRedirect({ config }: ExternalRegistrationRedirectProps) {
  const { withAttribution, trackEvent } = useAttribution();
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;

    const url = resolveOfficialRegistrationUrl(config);
    if (!url) return;

    void trackAnalytics("register_click", { destination: "external", step: "redirect" });
    void trackEvent("register_click", { destination: "external", step: "redirect" });
    void trackInviteConversion(trackEvent, { action: "register" });

    window.location.assign(withAttribution(url));
  }, [config, trackEvent, withAttribution]);

  return (
    <div className="bg-surface-container-low p-space-lg flex flex-col items-center gap-3 rounded-2xl text-center shadow-sm">
      <MaterialIcon name="progress_activity" className="text-secondary animate-spin text-3xl" />
      <p className="font-body-md text-body-md text-on-surface">
        Taking you to the official General Assembly registration system…
      </p>
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        Your campaign attribution is included where supported.
      </p>
    </div>
  );
}
