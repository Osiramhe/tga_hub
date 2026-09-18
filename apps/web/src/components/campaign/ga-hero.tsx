"use client";

import type { CampaignConfig } from "@gah/types";
import Link from "next/link";

import { useAttribution } from "@/components/attribution";
import { MaterialIcon } from "@/components/stitch/icon";
import type { EventStateContext } from "@/lib/campaign/event-state";
import { formatEventDateRange } from "@/lib/format";

interface GAHeroProps {
  config: CampaignConfig;
  stateContext: EventStateContext;
}

const ctaClass =
  "w-full sm:w-auto px-8 py-3.5 rounded-lg bg-gradient-to-r from-primary via-primary-fixed to-primary-container text-on-primary font-label-md text-label-md uppercase tracking-[0.08em] font-bold shadow-lg hover:brightness-110 active:scale-95 transition-all text-center flex items-center justify-center gap-2";

export function GAHero({ config, stateContext }: GAHeroProps) {
  const { withAttribution, trackEvent } = useAttribution();
  const registerHref = withAttribution(config.registerUrl ?? "#register");
  const watchHref = withAttribution(config.streamUrl ?? config.watchUrl ?? "/watch");

  return (
    <div className="relative w-full overflow-hidden">
      <div className="from-primary/10 via-primary-container/5 pointer-events-none absolute left-1/2 top-0 -z-10 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-b to-transparent blur-3xl" />
      <div className="bg-secondary-container/10 pointer-events-none absolute right-10 top-48 -z-10 h-96 w-96 rounded-full blur-3xl" />

      <section
        className="px-gutter-sm lg:px-gutter-lg relative mx-auto flex w-full max-w-7xl flex-col items-center pb-16 pt-4 text-center lg:pb-24"
        aria-labelledby="hero-theme"
      >
        <div className="bg-surface-container-high mb-8 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 shadow-md">
          <MaterialIcon name="workspace_premium" className="text-primary text-base" filled />
          <span className="font-label-caps text-label-caps text-primary uppercase tracking-[0.2em]">
            Koinonia Global Presents
          </span>
          <span className="bg-outline h-1 w-1 rounded-full" />
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest">
            Global Convocation
          </span>
        </div>

        <p className="font-label-caps text-label-caps text-outline mb-2 uppercase tracking-[0.3em]">
          The Apostolic &amp; Prophetic Gathering of the Saints
        </p>
        <h2 className="font-headline-sm text-headline-sm text-on-surface-variant mb-3 uppercase tracking-widest">
          {config.title} 2026
        </h2>

        <h1
          id="hero-theme"
          className="font-display-xl text-display-xl from-primary via-primary-fixed to-primary-container mb-6 max-w-5xl bg-gradient-to-r bg-clip-text uppercase tracking-tight text-transparent drop-shadow-sm lg:text-[5rem] lg:leading-[5.25rem]"
        >
          {config.tagline}
        </h1>

        <div className="mb-8 max-w-3xl px-4">
          <p className="font-headline-sm text-headline-sm text-on-surface/90 font-normal italic leading-relaxed">
            &ldquo;Nay, in all these things we are more than conquerors through him that loved
            us.&rdquo;
          </p>
          <span className="font-label-caps text-label-caps text-primary mt-2 block uppercase tracking-[0.25em]">
            {config.scripture} • Authorized King James Citation
          </span>
        </div>

        <div className="bg-surface-container mb-6 flex max-w-3xl flex-wrap items-center justify-center gap-2 rounded-full px-5 py-2.5 shadow-md sm:gap-4">
          <div className="text-on-surface flex items-center gap-2">
            <MaterialIcon name="calendar_month" className="text-primary text-lg" />
            <time
              dateTime={config.startsAt}
              className="font-label-md text-label-md font-semibold tracking-wide"
            >
              {formatEventDateRange(config.startsAt, config.endsAt)}
            </time>
          </div>
          <span className="text-outline hidden sm:inline">•</span>
          <div className="text-on-surface-variant flex items-center gap-2">
            <MaterialIcon name="pin_drop" className="text-outline text-lg" />
            <span className="font-label-md text-label-md">
              [Venue to be Confirmed], Abuja &amp; Worldwide
            </span>
          </div>
        </div>

        {config.featuredMinister && (
          <div className="bg-surface-container-low mb-10 flex items-center gap-3 rounded-lg px-4 py-2 shadow-sm">
            <span className="bg-primary h-2 w-2 animate-pulse rounded-full" />
            <p className="font-body-sm text-body-sm text-on-surface">
              <span className="text-primary font-semibold">Key Minister:</span>{" "}
              {config.featuredMinister.name} &amp; Anointed Global Ministers
            </p>
          </div>
        )}

        <div className="mb-8 flex w-full max-w-xl flex-col items-center justify-center gap-3.5 sm:flex-row">
          {stateContext.showRegister && (
            <Link
              href={registerHref}
              onClick={() => void trackEvent("register_click")}
              className={ctaClass}
            >
              <MaterialIcon name="badge" className="text-lg" />
              Register to Attend
            </Link>
          )}
          {stateContext.showWatchDominant ? (
            <Link
              href={watchHref}
              onClick={() => void trackEvent("watch_click")}
              className={ctaClass}
            >
              <MaterialIcon name="play_circle" className="text-lg" />
              Watch Now
            </Link>
          ) : (
            <>
              <Link
                href="#invite"
                onClick={() => void trackEvent("register_click", { action: "invite" })}
                className="bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-center font-semibold uppercase tracking-wider shadow-sm transition-all sm:w-auto"
              >
                <MaterialIcon name="outgoing_mail" className="text-tertiary text-lg" />
                Invite Someone
              </Link>
              <Link
                href={watchHref}
                onClick={() => void trackEvent("watch_click")}
                className="bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-primary font-label-md text-label-md flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-center font-semibold uppercase tracking-wider shadow-sm transition-all sm:w-auto"
              >
                <MaterialIcon name="play_circle" className="text-secondary text-lg" />
                Digital Broadcast
              </Link>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
