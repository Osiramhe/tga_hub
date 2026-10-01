import type { CampaignConfig } from "@gah/types";

import { formatEventDateRange, formatVenueLine } from "@/lib/format";

interface EventInfoStripProps {
  config: CampaignConfig;
}

function stateLabel(state: CampaignConfig["state"]): string {
  switch (state) {
    case "LIVE_EVENT":
      return "Live now";
    case "POST_EVENT":
      return "Post-event";
    case "PRE_LAUNCH":
      return "Pre-launch";
    case "CAMPAIGN":
      return "Registration open";
    default:
      return "Countdown";
  }
}

export function EventInfoStrip({ config }: EventInfoStripProps) {
  const venue = config.venue;
  const venueName = venue?.name ?? "Venue to be announced";
  const venueSub = venue?.city ?? venue?.address ?? "Details forthcoming";

  return (
    <section className="bg-surface-container-low w-full shadow-[inset_0_1px_0_rgba(0,0,0,0.06),inset_0_-1px_0_rgba(0,0,0,0.06)]">
      <div className="px-margin-mobile py-space-md md:px-margin mx-auto max-w-[1440px]">
        <div className="gap-space-md grid grid-cols-2 md:grid-cols-4">
          <div className="flex flex-col space-y-0.5">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest">
              Dates
            </span>
            <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
              {formatEventDateRange(config.startsAt, config.endsAt)}
            </span>
            <span className="font-mono-telemetry text-mono-telemetry text-on-surface-variant">
              {config.scripture}
            </span>
          </div>
          <div className="flex flex-col space-y-0.5">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest">
              Venue
            </span>
            <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
              {venueName}
            </span>
            <span className="font-mono-telemetry text-mono-telemetry text-on-surface-variant">
              {formatVenueLine(venue ?? {}) ?? venueSub}
            </span>
          </div>
          <div className="flex flex-col space-y-0.5">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest">
              Guest Minister
            </span>
            <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
              {config.featuredMinister?.name ?? "Apostle Joshua Selman"}
            </span>
            <span className="font-mono-telemetry text-mono-telemetry text-on-surface-variant">
              {config.featuredMinister?.role ?? "Guest Minister"}
            </span>
          </div>
          <div className="flex flex-col space-y-0.5">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest">
              Status
            </span>
            <div className="flex items-center gap-2">
              <span className="bg-secondary h-2 w-2 rounded-full" />
              <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                {stateLabel(config.state)}
              </span>
            </div>
            <span className="font-mono-telemetry text-mono-telemetry text-on-surface-variant">
              {config.tagline}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
