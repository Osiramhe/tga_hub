"use client";

import Link from "next/link";

import { useAttribution } from "@/components/attribution";
import { trackInviteConversion } from "@/lib/invite/track-conversion";

interface OfficialRegistrationCompleteProps {
  successPath: string;
  eventTitle: string;
}

export function OfficialRegistrationComplete({
  successPath,
  eventTitle,
}: OfficialRegistrationCompleteProps) {
  const { withAttribution, trackEvent } = useAttribution();
  const successHref = withAttribution(successPath);

  return (
    <div className="bg-surface-container-low space-y-space-md p-space-lg rounded-2xl shadow-sm">
      <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
        Confirm below after you have completed registration for{" "}
        <strong className="text-on-surface">{eventTitle}</strong>. Your campaign attribution from
        the Hub is preserved for analytics on this journey.
      </p>
      <Link
        href={successHref}
        className="font-label-caps text-label-caps bg-secondary text-on-secondary hover:bg-secondary-fixed h-13 sm:px-space-xl inline-flex w-full items-center justify-center rounded-lg font-bold uppercase tracking-wider sm:w-auto"
        onClick={() => {
          void trackEvent("register_click", {
            destination: "official_complete",
            step: "success_redirect",
          });
          void trackInviteConversion(trackEvent, { action: "register" });
        }}
      >
        I&apos;ve completed registration →
      </Link>
    </div>
  );
}
