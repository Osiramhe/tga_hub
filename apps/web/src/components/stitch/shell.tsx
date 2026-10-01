"use client";

import type { CampaignConfig } from "@gah/types";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { useAttribution } from "@/components/attribution";
import { RegisterAction } from "@/components/campaign/register-actions";
import { KOINONIA_LOGO_PATH } from "@/config/stitch-assets";
import { hasExternalRegistration, resolveRegisterHref } from "@/lib/campaign/resolve-register-href";
import { trackAnalytics } from "@/lib/analytics";
import type { EventStateContext } from "@/lib/campaign/event-state";

export type NavPath =
  "home" | "event" | "programme" | "ministers" | "logistics" | "live-updates" | "watch" | "invite";

const NAV_ITEMS: { label: string; path: NavPath; href: string }[] = [
  { label: "Event", path: "event", href: "/event" },
  { label: "Programme", path: "programme", href: "/programme" },
  { label: "Guests", path: "ministers", href: "/#ministers" },
];

function resolveActivePath(pathname: string): NavPath {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/event")) return "event";
  if (pathname.startsWith("/programme")) return "programme";
  if (pathname.startsWith("/logistics")) return "logistics";
  if (pathname.startsWith("/updates")) return "live-updates";
  if (pathname.startsWith("/watch")) return "watch";
  if (pathname.startsWith("/invite")) return "invite";
  return "home";
}

interface StitchShellProps {
  config: CampaignConfig;
  stateContext: EventStateContext;
  activePath?: NavPath;
}

export function StitchShell({ config, stateContext, activePath }: StitchShellProps) {
  const pathname = usePathname();
  const current = activePath ?? resolveActivePath(pathname);
  const { withAttribution } = useAttribution();
  const registerHref = resolveRegisterHref(config);
  const registerExternal = hasExternalRegistration(config);
  const watchHref = withAttribution(config.streamUrl ?? config.watchUrl ?? "/watch");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-surface/90 fixed inset-x-0 top-0 z-50 shadow-[0_1px_8px_rgba(0,0,0,0.06)] backdrop-blur-xl">
      <div className="px-margin-mobile md:px-margin mx-auto flex h-20 max-w-[1440px] items-center justify-between">
        <Link href="/" className="gap-space-md flex items-center">
          <Image
            src={KOINONIA_LOGO_PATH}
            alt="Koinonia — Intimacy, Partnership, Fellowship"
            width={160}
            height={48}
            className="h-10 w-auto object-contain"
            priority
          />
          <div className="hidden flex-col sm:flex">
            <span className="font-label-caps text-label-caps text-on-surface uppercase tracking-widest">
              General Assembly 2026
            </span>
            <span className="font-mono-telemetry text-mono-telemetry text-on-surface-variant uppercase tracking-wider">
              Koinonia Global
            </span>
          </div>
        </Link>

        <div className="gap-space-xl flex items-center">
          <nav className="gap-space-lg hidden items-center md:flex" aria-label="Main">
            {NAV_ITEMS.map((item) => {
              const isActive = item.path === current;
              return (
                <Link
                  key={item.path}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive
                      ? "font-headline-sm text-headline-sm text-on-surface uppercase tracking-wider transition-colors"
                      : "font-label-caps text-label-caps text-on-surface-variant hover:text-on-surface uppercase tracking-wider transition-colors"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/watch"
              className="font-label-caps text-label-caps text-on-surface-variant hover:text-on-surface uppercase tracking-wider transition-colors"
            >
              Watch
            </Link>
          </nav>

          <div className="gap-space-md flex items-center">
            {stateContext.showWatchDominant ? (
              <Link
                href={watchHref}
                onClick={() => void trackAnalytics("watch_click")}
                className="font-label-caps text-label-caps bg-secondary px-space-lg text-on-secondary hover:bg-secondary-fixed inline-flex h-12 items-center justify-center rounded-lg uppercase tracking-wider transition-colors"
              >
                Watch Now
              </Link>
            ) : stateContext.showRegister ? (
              <RegisterAction
                href={registerHref}
                external={registerExternal}
                className="font-label-caps text-label-caps bg-primary px-space-lg text-on-primary hover:bg-secondary hover:text-on-secondary inline-flex h-12 items-center justify-center rounded-lg uppercase tracking-wider transition-colors"
              >
                Register to Attend
              </RegisterAction>
            ) : null}
            <button
              type="button"
              aria-label="Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              className="bg-surface-container-low text-on-surface hover:bg-surface-container flex h-12 w-12 flex-col items-center justify-center gap-1.5 rounded-lg transition-colors md:hidden"
            >
              <span className="bg-on-surface block h-[1.5px] w-5" />
              <span className="bg-on-surface block h-[1.5px] w-5" />
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <nav
          className="border-outline-variant/30 bg-surface px-margin-mobile py-space-md flex flex-col gap-2 border-t md:hidden"
          aria-label="Mobile"
        >
          {[...NAV_ITEMS, { label: "Watch", path: "watch" as NavPath, href: "/watch" }].map(
            (item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="font-label-caps text-label-caps text-on-surface py-2 uppercase tracking-wider"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>
      )}
    </header>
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
  const registerHref = resolveRegisterHref(config);
  const registerExternal = hasExternalRegistration(config);
  const watchHref = withAttribution(config.streamUrl ?? config.watchUrl ?? "/watch");

  return (
    <nav
      className="bg-surface-container-low/95 fixed inset-x-0 bottom-0 z-50 flex h-16 items-center justify-around border-t border-black/5 px-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur-2xl sm:hidden"
      aria-label="Quick actions"
    >
      {stateContext.showWatchDominant ? (
        <Link
          href={watchHref}
          onClick={() => void trackAnalytics("watch_click")}
          className="font-label-caps text-label-caps bg-secondary text-on-secondary max-w-[110px] flex-1 rounded-lg py-2.5 text-center font-bold uppercase tracking-wider"
        >
          Watch
        </Link>
      ) : stateContext.showRegister ? (
        <RegisterAction
          href={registerHref}
          external={registerExternal}
          className="font-label-caps text-label-caps bg-secondary text-on-secondary max-w-[110px] flex-1 rounded-lg py-2.5 text-center font-bold uppercase tracking-wider"
        >
          Register
        </RegisterAction>
      ) : (
        <Link
          href="/updates"
          className="font-label-caps text-label-caps bg-secondary text-on-secondary max-w-[110px] flex-1 rounded-lg py-2.5 text-center font-bold uppercase tracking-wider"
        >
          Updates
        </Link>
      )}
      <Link
        href="/#invite"
        onClick={() => void trackAnalytics("invite_click")}
        className="font-label-caps text-label-caps text-on-surface bg-surface-container max-w-[110px] flex-1 rounded-lg py-2.5 text-center font-semibold uppercase tracking-wider"
      >
        Invite
      </Link>
      <Link
        href="/programme"
        className="font-label-caps text-label-caps text-on-surface-variant max-w-[110px] flex-1 rounded-lg py-2.5 text-center uppercase tracking-wider"
      >
        Schedule
      </Link>
    </nav>
  );
}

export function StitchFooter() {
  return (
    <footer className="bg-surface-container-low py-space-xl w-full shadow-[0_-1px_8px_rgba(0,0,0,0.02)]">
      <div className="px-margin-mobile md:px-margin mx-auto max-w-[1440px]">
        <div className="gap-space-lg pb-space-lg flex flex-col md:flex-row md:items-center md:justify-between">
          <div className="gap-space-sm flex flex-wrap items-center">
            <span className="font-label-caps text-label-caps text-on-surface uppercase tracking-widest">
              Koinonia Global
            </span>
            <span className="font-mono-telemetry text-mono-telemetry text-on-surface-variant">
              © 2026 The General Assembly. All rights reserved.
            </span>
          </div>
          <nav className="gap-x-space-lg gap-y-space-xs flex flex-wrap items-center">
            <Link
              href="/event"
              className="font-mono-telemetry text-mono-telemetry text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Event
            </Link>
            <Link
              href="/programme"
              className="font-mono-telemetry text-mono-telemetry text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Programme
            </Link>
            <Link
              href="/logistics"
              className="font-mono-telemetry text-mono-telemetry text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Logistics
            </Link>
            <Link
              href="/watch"
              className="font-mono-telemetry text-mono-telemetry text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Broadcast
            </Link>
            <Link
              href="/register"
              className="font-mono-telemetry text-mono-telemetry text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Register
            </Link>
            <Link
              href="/faq"
              className="font-mono-telemetry text-mono-telemetry text-on-surface-variant hover:text-on-surface transition-colors"
            >
              FAQ
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

export function StitchMain({ children }: { children: React.ReactNode }) {
  return (
    <main
      id="main-content"
      className="bg-surface min-h-[calc(100vh-280px)] w-full pb-20 pt-20 sm:pb-12"
    >
      <div className="selection:bg-secondary selection:text-on-secondary flex w-full flex-col">
        {children}
      </div>
    </main>
  );
}
