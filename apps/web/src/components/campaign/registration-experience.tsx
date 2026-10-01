"use client";

import type { CampaignConfig } from "@gah/types";

import { ExternalRegistrationRedirect } from "@/components/campaign/external-registration-redirect";
import { HubRegistrationForm } from "@/components/campaign/hub-registration-form";
import {
  getRegistrationMode,
  isRegistrationOpen,
} from "@/lib/registration/resolve-registration-mode";

interface RegistrationExperienceProps {
  config: CampaignConfig;
}

export function RegistrationExperience({ config }: RegistrationExperienceProps) {
  const mode = getRegistrationMode(config);
  const open = isRegistrationOpen(config);

  if (!open) {
    return (
      <div className="bg-surface-container-low p-space-lg rounded-2xl shadow-sm">
        <p className="font-body-md text-body-md text-on-surface-variant">
          Registration is not open at the moment. Check live updates for announcements.
        </p>
      </div>
    );
  }

  if (mode === "EXTERNAL") {
    return <ExternalRegistrationRedirect config={config} />;
  }

  return <HubRegistrationForm config={config} />;
}
