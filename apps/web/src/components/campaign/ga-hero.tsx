"use client";

import type { CampaignConfig } from "@gah/types";
import { BrandImage } from "@/components/brand/brand-image";
import Link from "next/link";

import { useAttribution } from "@/components/attribution";
import { RegisterHubLink } from "@/components/campaign/register-actions";
import { CountdownGrid } from "@/components/stitch/countdown-grid";
import { MaterialIcon } from "@/components/stitch/icon";
import { GA_HERO_POSTER_PATH } from "@/config/stitch-assets";
import type { EventStateContext } from "@/lib/campaign/event-state";
import {
  formatEventDateRange,
  formatHeroDaySpan,
  formatHeroMonthYear,
  formatVenueLine,
} from "@/lib/format";

interface GAHeroProps {
  config: CampaignConfig;
  stateContext: EventStateContext;
}

export function GAHero({ config, stateContext }: GAHeroProps) {
  const { withAttribution, trackEvent } = useAttribution();
  const watchHref = withAttribution(config.streamUrl ?? config.watchUrl ?? "/watch");
  const venueLine = config.venue ? formatVenueLine(config.venue) : null;
  const cityLine = config.venue?.city ?? "Details forthcoming";

  return (
    <section className="relative w-full overflow-hidden bg-[#1a1208] text-white">
      <div className="absolute inset-0" aria-hidden="true">
        <BrandImage
          src={GA_HERO_POSTER_PATH}
          alt=""
          fill
          priority
          sizes="100vw"
          className="scale-105 object-cover object-[center_20%] opacity-[0.38] blur-[1px]"
        />
        <div className="via-[#0d0c0a]/88 to-[#1a1208]/92 absolute inset-0 bg-gradient-to-br from-[#1a1208]/95" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0c0a] via-transparent to-[#1a1208]/55" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(201,162,39,0.12),transparent_55%)]" />
      </div>

      <div className="px-margin-mobile py-space-lg md:px-margin relative z-10 mx-auto w-full max-w-[1440px] lg:py-20">
        <div className="space-y-space-md flex min-h-[520px] max-w-3xl flex-col justify-center">
          <div className="border-secondary/40 bg-secondary/20 inline-flex items-center gap-2 self-start rounded-full border px-3.5 py-1.5 backdrop-blur-md">
            <span className="bg-secondary h-2 w-2 animate-pulse rounded-full" />
            <span className="font-label-caps text-label-caps text-secondary-fixed font-bold uppercase tracking-widest">
              Koinonia Global Presents
            </span>
          </div>

          <div className="flex flex-col space-y-1">
            <span className="font-mono-telemetry text-mono-telemetry text-secondary font-semibold uppercase tracking-[0.25em]">
              {config.tagline}
            </span>
            <span className="select-none text-[72px] font-extrabold leading-none tracking-tighter text-white sm:text-[96px]">
              {formatHeroDaySpan(config.startsAt, config.endsAt)}
            </span>
            <div className="gap-space-sm flex items-center pt-1">
              <span className="font-headline-sm text-headline-sm font-bold uppercase tracking-wider text-white">
                {formatHeroMonthYear(config.startsAt)}
              </span>
              <span className="bg-secondary h-1.5 w-1.5 rounded-full" />
              <span className="font-label-caps text-label-caps text-surface-variant uppercase tracking-widest">
                {cityLine.toUpperCase()}
              </span>
            </div>
          </div>

          {stateContext.showCountdown && (
            <div className="pt-space-sm">
              <span className="font-label-caps text-secondary mb-2 block text-[11px] font-semibold uppercase tracking-widest">
                Countdown to convocation
              </span>
              <CountdownGrid targetDate={config.startsAt} variant="hero" />
            </div>
          )}

          <p className="font-mono-telemetry text-mono-telemetry text-surface-variant/90">
            {config.scripture}
          </p>

          <div className="gap-space-md pt-space-sm flex flex-col sm:flex-row sm:items-center">
            {stateContext.showWatchDominant ? (
              <Link
                href={watchHref}
                onClick={() => void trackEvent("watch_click")}
                className="font-label-caps text-label-caps h-13 bg-secondary px-space-xl text-on-secondary hover:bg-secondary-fixed inline-flex items-center justify-center rounded-lg font-bold uppercase tracking-wider shadow-lg"
              >
                Watch Now →
              </Link>
            ) : stateContext.showRegister ? (
              <RegisterHubLink className="font-label-caps text-label-caps h-13 bg-secondary px-space-xl text-on-secondary hover:bg-secondary-fixed inline-flex items-center justify-center rounded-lg font-bold uppercase tracking-wider shadow-lg">
                Register to Attend →
              </RegisterHubLink>
            ) : null}
            <Link
              href="/programme"
              className="font-label-caps text-label-caps h-13 px-space-lg inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/10 uppercase tracking-wider backdrop-blur-md hover:bg-white/20"
            >
              Explore Schedule ↓
            </Link>
          </div>

          <div className="font-mono-telemetry text-mono-telemetry gap-x-space-md text-surface-variant flex flex-wrap items-center gap-y-2 uppercase tracking-wider">
            <span className="flex items-center gap-1.5 text-white">
              <MaterialIcon name="calendar_today" className="text-secondary text-[18px]" />
              {formatEventDateRange(config.startsAt, config.endsAt)}
            </span>
            {venueLine && (
              <>
                <span className="text-secondary">•</span>
                <span className="flex items-center gap-1.5 text-white">
                  <MaterialIcon name="location_on" className="text-secondary text-[18px]" />
                  {venueLine}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
