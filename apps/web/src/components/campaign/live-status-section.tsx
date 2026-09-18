"use client";

import type { EventState } from "@gah/types";
import Link from "next/link";

import { useAttribution } from "@/components/attribution";
import { MaterialIcon } from "@/components/stitch/icon";

const STATUS_LABELS: Record<EventState, string> = {
  PRE_LAUNCH: "Pre-Launch",
  CAMPAIGN: "Pre-Convocation Campaign in Progress",
  COUNTDOWN: "Countdown to Convocation",
  LIVE_EVENT: "Live Event in Progress",
  POST_EVENT: "Event Concluded",
};

interface LiveStatusSectionProps {
  state: EventState;
  watchUrl?: string | null;
}

export function LiveStatusSection({ state, watchUrl }: LiveStatusSectionProps) {
  const { withAttribution, trackEvent } = useAttribution();
  const href = withAttribution(watchUrl ?? "/watch");

  return (
    <section className="px-gutter-sm lg:px-gutter-lg mx-auto mb-16 w-full max-w-7xl">
      <div className="bg-surface-container-low flex flex-col items-start justify-between gap-6 rounded-2xl p-6 shadow-lg sm:p-8 lg:flex-row lg:items-center">
        <div className="flex items-start gap-4">
          <div className="relative mt-1 shrink-0">
            <span className="bg-secondary block h-3.5 w-3.5 animate-ping rounded-full" />
            <span className="bg-secondary-container absolute inset-0 h-3.5 w-3.5 rounded-full" />
          </div>
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-label-caps text-label-caps text-secondary font-bold uppercase tracking-widest">
                Event Status: {STATUS_LABELS[state]}
              </span>
              <span className="bg-surface-container-highest text-outline font-code-sm text-code-sm rounded px-2 py-0.5">
                OFFICIAL HUB
              </span>
            </div>
            <h4 className="font-title-lg text-title-lg text-on-surface mt-1">
              {state === "LIVE_EVENT"
                ? "The General Assembly is Live"
                : "Next Broadcast: Opening Session"}
            </h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              Wednesday 18 November 2026 • 6:00 PM GMT+1 (Koinonia Abuja Studio &amp; Main Plenary)
            </p>
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto">
          <Link
            href={href}
            onClick={() => void trackEvent("watch_click")}
            className="bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 uppercase tracking-wider shadow-sm transition-all sm:flex-none"
          >
            <MaterialIcon name="sensors" className="text-secondary text-lg" />
            Broadcast Channel
          </Link>
          <Link
            href="#notification-opt-in"
            className="bg-primary text-on-primary font-label-md text-label-md flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-bold uppercase tracking-wider shadow-sm transition-all hover:brightness-110 active:scale-95 sm:flex-none"
          >
            <MaterialIcon name="notifications_active" className="text-on-primary text-lg" />
            Subscribe for Live Alerts
          </Link>
        </div>
      </div>
    </section>
  );
}
