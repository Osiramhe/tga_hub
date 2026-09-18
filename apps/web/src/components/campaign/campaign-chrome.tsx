"use client";

import type { CampaignConfig } from "@gah/types";
import { useEffect, useState } from "react";

import { CtaLink, useAttribution } from "@/components/attribution";
import { trackAnalytics } from "@/lib/analytics";
import type { EventStateContext } from "@/lib/campaign/event-state";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Programme", href: "#programme" },
  { label: "Ministers", href: "#ministers" },
  { label: "Logistics", href: "#logistics" },
  { label: "Live Updates", href: "#updates", live: true },
  { label: "Watch", href: "#watch" },
];

interface CampaignChromeProps {
  config: CampaignConfig;
  stateContext: EventStateContext;
}

export function CampaignChrome({ config, stateContext }: CampaignChromeProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { withAttribution } = useAttribution();
  const registerHref = withAttribution(config.registerUrl ?? "#register");
  const watchHref = withAttribution(config.streamUrl ?? config.watchUrl ?? "#watch");

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <aside className="ga-banner" aria-label="Campaign announcement">
        <span className="ga-banner__dot" aria-hidden="true" />
        <p className="ga-banner__text">
          <strong>THE GENERAL ASSEMBLY 2026</strong>
          {" · "}
          18–22 NOV 2026 · {config.tagline} ({config.scripture}) · APOSTLE JOSHUA SELMAN
        </p>
      </aside>

      <header className="ga-header">
        <div className="ga-header__inner">
          <a href="/" className="ga-header__brand">
            <span className="ga-header__mark" aria-hidden="true">
              ★
            </span>
            <span>
              <span className="ga-header__brand-title">GENERAL ASSEMBLY &rsquo;26</span>
              <span className="ga-header__brand-sub">Koinonia Global</span>
            </span>
          </a>

          <nav className="ga-header__nav" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`ga-header__nav-link${link.live ? "ga-header__nav-link--live" : ""}`}
              >
                {link.live && <span className="ga-header__live-dot" aria-hidden="true" />}
                {link.label}
              </a>
            ))}
          </nav>

          <div className="ga-header__actions">
            <button
              type="button"
              className="ga-mobile-nav__toggle"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                {menuOpen ? (
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
                )}
              </svg>
            </button>
            {stateContext.showRegister && (
              <CtaLink href={registerHref} variant="gold" size="sm" trackAs="register_click">
                Register to Attend
              </CtaLink>
            )}
            {stateContext.showWatchDominant && (
              <CtaLink href={watchHref} variant="gold" size="sm" trackAs="watch_click">
                Watch Now
              </CtaLink>
            )}
          </div>
        </div>
      </header>

      <div
        className={`ga-mobile-nav__panel${menuOpen ? "ga-mobile-nav__panel--open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <div className="ga-mobile-nav__sheet" role="dialog" aria-label="Navigation menu">
          <ul className="ga-mobile-nav__links">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="ga-mobile-nav__link"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          aria-label="Close menu"
          style={{
            position: "absolute",
            inset: 0,
            border: "none",
            background: "transparent",
            cursor: "pointer",
          }}
          onClick={() => setMenuOpen(false)}
        />
      </div>

      <nav className="ga-mobile-dock" aria-label="Quick actions">
        <a
          href={stateContext.showWatchDominant ? watchHref : registerHref}
          className="ga-mobile-dock__item ga-mobile-dock__item--register"
          onClick={() =>
            void trackAnalytics(stateContext.showWatchDominant ? "watch_click" : "register_click")
          }
        >
          {stateContext.showWatchDominant ? "Watch" : "Register"}
        </a>
        <a
          href="#invite"
          className="ga-mobile-dock__item ga-mobile-dock__item--invite"
          onClick={() => void trackAnalytics("invite_click")}
        >
          Invite
        </a>
        <a
          href="#watch"
          className="ga-mobile-dock__item ga-mobile-dock__item--watch"
          onClick={() => void trackAnalytics("watch_click")}
        >
          Watch
        </a>
      </nav>
    </>
  );
}
