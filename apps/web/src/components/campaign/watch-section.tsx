"use client";

import Link from "next/link";

import { useAttribution } from "@/components/attribution";
import { MaterialIcon } from "@/components/stitch/icon";
import type { EventStateContext } from "@/lib/campaign/event-state";

interface WatchSectionProps {
  stateContext: EventStateContext;
  headline?: string | null;
  description?: string | null;
  streamUrl?: string | null;
  watchUrl?: string | null;
}

export function WatchSection({
  stateContext,
  headline,
  description,
  streamUrl,
  watchUrl,
}: WatchSectionProps) {
  const { withAttribution, trackEvent } = useAttribution();
  const href = withAttribution(streamUrl ?? watchUrl ?? "/watch");
  const isLive = stateContext.isLive;

  return (
    <section id="watch" className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl py-16">
      <div className="bg-surface-container-low flex flex-col items-center justify-between gap-6 rounded-2xl p-8 shadow-lg md:flex-row">
        <div>
          <span className="font-label-caps text-label-caps text-primary uppercase tracking-[0.25em]">
            Digital Broadcast
          </span>
          <h2 className="font-headline-md text-headline-md text-on-surface mt-2">
            {isLive
              ? "The General Assembly is Live"
              : (headline ?? "Experience The General Assembly")}
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-xl">
            {isLive
              ? "Join the live stream now."
              : (description ??
                "Digital participation details will be published here when available.")}
          </p>
        </div>
        <Link
          href={href}
          onClick={() => void trackEvent("watch_click")}
          className="from-primary via-primary-fixed to-primary-container text-on-primary font-label-md text-label-md inline-flex items-center gap-2 rounded-lg bg-gradient-to-r px-6 py-3.5 font-bold uppercase tracking-wider shadow-lg transition-all hover:brightness-110 active:scale-95"
        >
          <MaterialIcon name="play_circle" className="text-lg" />
          {isLive ? "Watch Now" : "Broadcast Portal"}
        </Link>
      </div>
    </section>
  );
}
