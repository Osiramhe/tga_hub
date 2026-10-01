"use client";

import type { CampaignConfig } from "@gah/types";
import Link from "next/link";
import { useEffect } from "react";

import { useAttribution } from "@/components/attribution";
import { HubShareActions } from "@/components/campaign/hub-share-actions";
import { ConfettiBurst } from "@/components/invite/confetti";
import { MaterialIcon } from "@/components/stitch/icon";
import { trackAnalytics } from "@/lib/analytics";

interface RegistrationSuccessPanelProps {
  config: CampaignConfig;
}

export function RegistrationSuccessPanel({ config }: RegistrationSuccessPanelProps) {
  const { trackEvent } = useAttribution();
  const directionsHref =
    config.venue?.directionsUrl ??
    config.logistics.find((l) => l.type === "directions")?.actionUrl ??
    "/logistics";

  useEffect(() => {
    void trackAnalytics("invite_converted", { surface: "registration_success" });
    void trackEvent("registration_success", { title: config.title });
  }, [config.title, trackEvent]);

  const shareTitle = `${config.title} 2026 | ${config.tagline}`;
  const shareText = `I'm registered for ${config.title} 2026 — ${config.tagline}. ${config.scripture} Join me:`;

  return (
    <>
      <ConfettiBurst active />
      <div className="bg-surface-container-low p-space-lg relative overflow-hidden rounded-3xl shadow-xl sm:p-10">
        <div className="from-secondary via-secondary-fixed to-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r" />

        <div className="pt-space-sm text-center">
          <span className="font-label-caps text-label-caps text-secondary uppercase tracking-[0.3em]">
            Registration success
          </span>
          <h1 className="font-headline-lg text-headline-lg text-on-surface mt-3">
            You&apos;re registered for General Assembly
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mx-auto mt-3 max-w-xl">
            {config.tagline} · {config.scripture}. This is the start of your convocation journey —
            stay connected, invite others, and prepare for arrival.
          </p>
        </div>

        <div className="gap-space-md mt-space-lg grid sm:grid-cols-2">
          <Link
            href="/updates"
            className="font-label-caps text-label-caps bg-primary text-on-primary hover:bg-secondary hover:text-on-secondary flex items-center justify-center gap-2 rounded-xl px-6 py-4 font-bold uppercase tracking-wider transition-colors"
          >
            <MaterialIcon name="campaign" />
            Get live updates
          </Link>
          <Link
            href="/invite"
            className="font-label-caps text-label-caps bg-secondary text-on-secondary hover:bg-secondary-fixed flex items-center justify-center gap-2 rounded-xl px-6 py-4 font-bold uppercase tracking-wider transition-colors"
          >
            <MaterialIcon name="diversity_3" />
            Invite someone
          </Link>
          <div className="bg-surface-container p-space-md rounded-xl sm:col-span-2">
            <p className="font-label-caps text-label-caps text-on-surface mb-3 text-center uppercase tracking-wider">
              Share General Assembly
            </p>
            <HubShareActions shareTitle={shareTitle} shareText={shareText} layout="grid" />
          </div>
          <Link
            href={directionsHref}
            onClick={() => void trackEvent("directions", { from: "registration_success" })}
            className="font-label-caps text-label-caps border-outline-variant text-on-surface hover:bg-surface-container-high flex items-center justify-center gap-2 rounded-xl border px-6 py-4 font-bold uppercase tracking-wider transition-colors sm:col-span-2"
          >
            <MaterialIcon name="directions" />
            Get directions
          </Link>
        </div>
      </div>
    </>
  );
}
