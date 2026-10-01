"use client";

import type { CampaignConfig } from "@gah/types";
import Image from "next/image";
import Link from "next/link";

import { useAttribution } from "@/components/attribution";
import { RegisterAction } from "@/components/campaign/register-actions";
import { CountdownGrid } from "@/components/stitch/countdown-grid";
import { MaterialIcon } from "@/components/stitch/icon";
import { GA_HERO_POSTER_PATH } from "@/config/stitch-assets";
import type { EventStateContext } from "@/lib/campaign/event-state";
import { hasExternalRegistration, resolveRegisterHref } from "@/lib/campaign/resolve-register-href";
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
  const registerHref = resolveRegisterHref(config);
  const registerExternal = hasExternalRegistration(config);
  const watchHref = withAttribution(config.streamUrl ?? config.watchUrl ?? "/watch");
  const venueLine = config.venue ? formatVenueLine(config.venue) : null;
  const cityLine = config.venue?.city ?? "Details forthcoming";

  return (
    <section className="relative w-full overflow-hidden bg-[#1a1208] text-white">
      <div className="absolute inset-0 bg-gradient-to-br from-[#1a1208] via-[#0d0c0a] to-[#1a1208]" />

      <div className="px-margin-mobile py-space-lg md:px-margin relative z-10 mx-auto w-full max-w-[1440px] lg:py-16">
        <div className="gap-space-lg lg:gap-gutter grid min-h-[520px] grid-cols-1 items-center lg:grid-cols-12">
          <div className="space-y-space-md flex flex-col justify-center lg:col-span-6 xl:col-span-5">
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
                <RegisterAction
                  href={registerHref}
                  external={registerExternal}
                  className="font-label-caps text-label-caps h-13 bg-secondary px-space-xl text-on-secondary hover:bg-secondary-fixed inline-flex items-center justify-center rounded-lg font-bold uppercase tracking-wider shadow-lg"
                >
                  Register to Attend →
                </RegisterAction>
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

          <div className="flex justify-center lg:col-span-6 lg:justify-end xl:col-span-7">
            <Image
              src={GA_HERO_POSTER_PATH}
              alt="The General Assembly 2026 — More Than Conquerors. Romans 8:37. 18–22 November 2026."
              width={520}
              height={780}
              priority
              className="ring-secondary/20 h-auto max-h-[min(85vh,720px)] w-auto max-w-full rounded-lg shadow-[0_24px_80px_rgba(0,0,0,0.55)] ring-1"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
