"use client";

import type { CampaignConfig } from "@gah/types";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback } from "react";

import { useAttribution } from "@/components/attribution";
import { trackAnalytics } from "@/lib/analytics";
import type { EventStateContext } from "@/lib/campaign/event-state";

import { MaterialIcon } from "./icon";

export type NavPath =
  "home" | "event" | "programme" | "ministers" | "logistics" | "live-updates" | "watch";

const NAV_ITEMS: { label: string; path: NavPath; href: string; live?: boolean }[] = [
  { label: "Home", path: "home", href: "/" },
  { label: "Event", path: "event", href: "/event" },
  { label: "Programme", path: "programme", href: "/programme" },
  { label: "Ministers", path: "ministers", href: "/#ministers" },
  { label: "Logistics", path: "logistics", href: "/logistics" },
  { label: "Live Updates", path: "live-updates", href: "/updates", live: true },
  { label: "Watch", path: "watch", href: "/watch" },
];

interface StitchShellProps {
  config: CampaignConfig;
  stateContext: EventStateContext;
  activePath?: NavPath;
}

function resolveActivePath(pathname: string): NavPath {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/event")) return "event";
  if (pathname.startsWith("/programme")) return "programme";
  if (pathname.startsWith("/logistics")) return "logistics";
  if (pathname.startsWith("/updates")) return "live-updates";
  if (pathname.startsWith("/watch")) return "watch";
  return "home";
}

export function StitchShell({ config, stateContext, activePath }: StitchShellProps) {
  const pathname = usePathname();
  const current = activePath ?? resolveActivePath(pathname);
  const { withAttribution } = useAttribution();
  const registerHref = withAttribution(config.registerUrl ?? "#register");
  const watchHref = withAttribution(config.streamUrl ?? config.watchUrl ?? "/watch");

  const handleShare = useCallback(async () => {
    const url = window.location.href.split("?")[0] ?? window.location.href;
    void trackAnalytics("invite_click");
    if (navigator.share) {
      try {
        await navigator.share({
          title: "The General Assembly 2026 | More Than Conquerors",
          text: `Join ${config.featuredMinister?.name ?? "Apostle Joshua Selman"} at The General Assembly 2026. ${config.tagline}.`,
          url,
        });
      } catch {
        /* cancelled */
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        /* blocked */
      }
    }
  }, [config.featuredMinister?.name, config.tagline]);

  return (
    <>
      <aside className="bg-surface-container-lowest fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 px-4 py-1.5 text-center shadow-[0_1px_8px_rgba(0,0,0,0.5)]">
        <span className="bg-primary hidden h-1.5 w-1.5 animate-pulse rounded-full sm:inline-block" />
        <p className="font-label-caps text-label-caps text-on-surface-variant truncate uppercase tracking-widest">
          <span className="text-primary font-bold">THE GENERAL ASSEMBLY 2026</span>
          {" • "}
          18–22 NOV 2026 • &ldquo;{config.tagline}&rdquo; ({config.scripture}) • APOSTLE JOSHUA
          SELMAN MINISTERING
        </p>
      </aside>

      <header className="bg-surface/85 fixed inset-x-0 top-7 z-40 shadow-[0_4px_24px_rgba(0,0,0,0.4)] backdrop-blur-xl">
        <div className="px-gutter-sm lg:px-gutter-lg flex h-20 w-full items-center justify-between gap-4">
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            <div className="bg-surface-container-high group-hover:bg-surface-container-highest flex h-10 w-10 items-center justify-center rounded-lg shadow-inner transition-colors">
              <MaterialIcon name="workspace_premium" className="text-primary text-2xl" />
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary leading-none tracking-tight transition-colors">
                GENERAL ASSEMBLY &rsquo;26
              </span>
              <span className="font-label-caps text-label-caps text-outline mt-1 uppercase tracking-wider">
                KOINONIA GLOBAL
              </span>
            </div>
          </Link>

          <nav
            className="bg-surface-container-low hidden items-center gap-1 rounded-full px-2 py-1.5 shadow-inner xl:flex"
            aria-label="Main"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = item.path === current;
              return (
                <Link
                  key={item.path}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`font-label-md text-label-md rounded-full px-3.5 py-1.5 transition-colors ${
                    isActive
                      ? "bg-surface-container-highest text-primary font-semibold"
                      : "text-on-surface-variant hover:text-on-surface"
                  } ${item.live ? "flex items-center gap-2" : ""}`}
                >
                  {item.live && (
                    <span className="relative flex h-2 w-2">
                      <span className="bg-tertiary absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" />
                      <span className="bg-tertiary relative inline-flex h-2 w-2 rounded-full" />
                    </span>
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              aria-label="Share Assembly"
              onClick={() => void handleShare()}
              className="bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex h-9 w-9 items-center justify-center rounded-lg transition-colors"
            >
              <MaterialIcon name="share" className="text-lg" />
            </button>
            {stateContext.showRegister && (
              <Link
                href={registerHref}
                onClick={() => void trackAnalytics("register_click")}
                className="from-primary via-primary-container to-outline-variant text-on-primary font-label-md text-label-md hidden items-center justify-center rounded-lg bg-gradient-to-br px-4 py-2 uppercase tracking-wider shadow-[0_2px_14px_rgba(212,175,55,0.25)] transition-all hover:brightness-110 active:scale-95 sm:inline-flex"
              >
                Register to Attend
              </Link>
            )}
            {stateContext.showWatchDominant && (
              <Link
                href={watchHref}
                onClick={() => void trackAnalytics("watch_click")}
                className="from-primary via-primary-container to-outline-variant text-on-primary font-label-md text-label-md hidden items-center justify-center rounded-lg bg-gradient-to-br px-4 py-2 uppercase tracking-wider shadow-[0_2px_14px_rgba(212,175,55,0.25)] transition-all hover:brightness-110 active:scale-95 sm:inline-flex"
              >
                Watch Now
              </Link>
            )}
            <div className="bg-primary flex h-8 w-8 items-center justify-center rounded-full">
              <MaterialIcon name="person" className="text-on-primary text-[18px]" />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

export function StitchMobileDock({
  config,
  stateContext,
}: {
  config: CampaignConfig;
  stateContext: EventStateContext;
}) {
  const { withAttribution } = useAttribution();
  const registerHref = withAttribution(config.registerUrl ?? "#register");
  const watchHref = withAttribution(config.streamUrl ?? config.watchUrl ?? "/watch");

  return (
    <nav
      className="bg-surface-container-low/95 fixed inset-x-0 bottom-0 z-50 flex h-16 items-center justify-around px-4 shadow-[0_-4px_20px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:hidden"
      aria-label="Quick actions"
    >
      <Link
        href={stateContext.showWatchDominant ? watchHref : registerHref}
        onClick={() =>
          void trackAnalytics(stateContext.showWatchDominant ? "watch_click" : "register_click")
        }
        className="bg-primary text-on-primary font-label-caps text-label-caps max-w-[100px] flex-1 rounded-lg px-3 py-2 text-center font-bold uppercase tracking-wider"
      >
        {stateContext.showWatchDominant ? "Watch" : "Register"}
      </Link>
      <Link
        href="/#invite"
        onClick={() => void trackAnalytics("invite_click")}
        className="bg-surface-container-high text-on-surface font-label-caps text-label-caps hover:bg-surface-container-highest max-w-[100px] flex-1 rounded-lg px-3 py-2 text-center font-semibold uppercase tracking-wider"
      >
        Invite
      </Link>
      <Link
        href={watchHref}
        onClick={() => void trackAnalytics("watch_click")}
        className="bg-secondary-container text-secondary font-label-caps text-label-caps flex max-w-[100px] flex-1 items-center justify-center gap-1 rounded-lg px-3 py-2 text-center font-bold uppercase tracking-wider"
      >
        <MaterialIcon name="play_arrow" className="text-sm" />
        Watch
      </Link>
    </nav>
  );
}

export function StitchFooter() {
  return (
    <footer className="bg-surface-container-low text-on-surface-variant w-full py-16">
      <div className="px-gutter-sm lg:px-gutter-lg mx-auto flex w-full max-w-7xl flex-col gap-12">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md">
            <div className="mb-4 flex items-center gap-3">
              <div className="bg-surface-container-high flex h-8 w-8 items-center justify-center rounded-lg">
                <MaterialIcon name="workspace_premium" className="text-primary text-xl" />
              </div>
              <span className="font-headline-sm text-headline-sm text-on-surface">
                THE GENERAL ASSEMBLY 2026
              </span>
            </div>
            <p className="font-headline-sm text-headline-sm text-primary mb-3 italic">
              &ldquo;Nay, in all these things we are more than conquerors through him that loved
              us.&rdquo;
            </p>
            <span className="font-label-caps text-label-caps text-outline uppercase tracking-widest">
              Romans 8:37 • Koinonia Global Convocation
            </span>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div className="flex flex-col gap-2.5">
              <span className="font-label-caps text-label-caps text-on-surface uppercase tracking-widest">
                Assembly
              </span>
              <Link
                href="/event"
                className="font-body-sm text-body-sm hover:text-primary transition-colors"
              >
                Event Overview
              </Link>
              <Link
                href="/programme"
                className="font-body-sm text-body-sm hover:text-primary transition-colors"
              >
                Programme Schedule
              </Link>
              <Link
                href="/#ministers"
                className="font-body-sm text-body-sm hover:text-primary transition-colors"
              >
                Ministers &amp; Hosts
              </Link>
              <Link
                href="/logistics"
                className="font-body-sm text-body-sm hover:text-primary transition-colors"
              >
                Accommodations &amp; Travel
              </Link>
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="font-label-caps text-label-caps text-on-surface uppercase tracking-widest">
                Engagement
              </span>
              <Link
                href="/watch"
                className="font-body-sm text-body-sm hover:text-primary transition-colors"
              >
                Broadcast &amp; Streaming
              </Link>
              <Link
                href="/updates"
                className="font-body-sm text-body-sm hover:text-primary transition-colors"
              >
                Live Telemetry
              </Link>
              <Link
                href="/#invite"
                className="font-body-sm text-body-sm hover:text-primary transition-colors"
              >
                Official Invitation
              </Link>
              <Link
                href="#register"
                className="font-body-sm text-body-sm hover:text-primary transition-colors"
              >
                Attendee Accreditation
              </Link>
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="font-label-caps text-label-caps text-on-surface uppercase tracking-widest">
                Governance
              </span>
              <Link
                href="/faq"
                className="font-body-sm text-body-sm hover:text-primary transition-colors"
              >
                Inquiries &amp; FAQ
              </Link>
            </div>
          </div>
        </div>
        <div className="bg-surface-container-low flex flex-col items-center justify-between gap-4 pt-8 sm:flex-row">
          <p className="font-body-sm text-body-sm text-outline">
            © 2026 Koinonia Global. All Rights Reserved. Eternal Dominion Mandate.
          </p>
          <div className="text-on-surface-variant flex items-center gap-4">
            <MaterialIcon
              name="podcasts"
              className="hover:text-primary cursor-pointer text-lg transition-colors"
            />
            <MaterialIcon
              name="live_tv"
              className="hover:text-primary cursor-pointer text-lg transition-colors"
            />
            <MaterialIcon
              name="public"
              className="hover:text-primary cursor-pointer text-lg transition-colors"
            />
            <MaterialIcon
              name="shield"
              className="hover:text-primary cursor-pointer text-lg transition-colors"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}

export function StitchMain({ children }: { children: React.ReactNode }) {
  return (
    <main
      id="main-content"
      className="bg-surface-container-lowest min-h-screen w-full pb-20 pt-28 sm:pb-12"
    >
      <div className="flex w-full flex-col">{children}</div>
    </main>
  );
}
