"use client";

import type { CampaignConfig } from "@gah/types";
import Link from "next/link";

import { useCampaignAttribution } from "@/components/attribution/attribution-provider";
import { OfficialRegistrationAction } from "@/components/campaign/register-actions";
import { MaterialIcon } from "@/components/stitch/icon";
import {
  hasOfficialRegistration,
  resolveRegistrationSuccessPath,
} from "@/lib/campaign/resolve-register-href";
import { formatEventDateRange } from "@/lib/format";

interface RegistrationFlowPanelProps {
  config: CampaignConfig;
}

const FLOW_STEPS = [
  { key: "hub", label: "Registration information", active: true },
  { key: "official", label: "Official registration system", active: false },
  { key: "success", label: "Next actions on the Hub", active: false },
] as const;

export function RegistrationFlowPanel({ config }: RegistrationFlowPanelProps) {
  const attribution = useCampaignAttribution();
  const officialReady = hasOfficialRegistration(config);
  const successPath = resolveRegistrationSuccessPath(config);

  return (
    <div className="space-y-space-lg">
      <ol className="grid gap-3 sm:grid-cols-3">
        {FLOW_STEPS.map((step, index) => (
          <li
            key={step.key}
            className={
              index === 0
                ? "border-secondary/40 bg-secondary-container/25 rounded-xl border p-4"
                : "bg-surface-container-low rounded-xl p-4 opacity-90"
            }
          >
            <span className="font-mono-telemetry text-mono-telemetry text-on-surface-variant block text-xs uppercase tracking-wider">
              Step {index + 1}
            </span>
            <span className="font-body-md text-body-md text-on-surface mt-1 block font-semibold">
              {step.label}
            </span>
          </li>
        ))}
      </ol>

      <div className="bg-surface-container-low space-y-space-md p-space-lg rounded-2xl shadow-sm">
        <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
          {config.title} · {config.tagline}
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
          The General Assembly Hub guides you to the{" "}
          <strong className="text-on-surface">approved registration process</strong> for{" "}
          {formatEventDateRange(config.startsAt, config.endsAt)}. Complete registration on the
          official system, then return here for live updates, invites, and directions.
        </p>

        {attribution && (
          <div className="border-outline-variant/40 bg-surface rounded-xl border p-4">
            <p className="font-label-caps text-label-caps text-secondary mb-2 uppercase tracking-wider">
              Campaign attribution (preserved on hand-off)
            </p>
            <ul className="font-mono-telemetry text-mono-telemetry text-on-surface-variant grid gap-1 text-sm">
              {attribution.utmSource && <li>Source: {attribution.utmSource}</li>}
              {attribution.utmMedium && <li>Channel: {attribution.utmMedium}</li>}
              {attribution.utmCampaign && <li>Campaign: {attribution.utmCampaign}</li>}
              {attribution.utmContent && <li>Campaign asset: {attribution.utmContent}</li>}
              {attribution.campaignId && (
                <li>Media partner / campaign ID: {attribution.campaignId}</li>
              )}
              {!attribution.utmSource &&
                !attribution.utmMedium &&
                !attribution.utmCampaign &&
                !attribution.campaignId && (
                  <li>Direct visit — attribution params will attach when present in your link.</li>
                )}
            </ul>
          </div>
        )}

        <OfficialRegistrationAction
          config={config}
          disabled={!officialReady}
          className="font-label-caps text-label-caps bg-secondary text-on-secondary hover:bg-secondary-fixed h-13 px-space-xl inline-flex w-full items-center justify-center rounded-lg font-bold uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          Continue to official registration →
        </OfficialRegistrationAction>

        <p className="font-body-sm text-body-sm text-on-surface-variant flex items-start gap-2">
          <MaterialIcon name="info" className="text-secondary mt-0.5 shrink-0 text-base" />
          After you register, the official system should send you to{" "}
          <Link href={successPath} className="text-secondary underline">
            registration success
          </Link>{" "}
          on this Hub (or configure{" "}
          <code className="font-mono-telemetry">registrationSuccessRedirectUrl</code> on the event).
        </p>
      </div>
    </div>
  );
}
