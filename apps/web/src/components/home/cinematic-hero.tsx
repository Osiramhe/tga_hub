import { Container, HeroCTA, IconArrowRight, Text } from "@gah/ui";
import type { HomepageEventDto } from "@gah/types";

import { CtaLink } from "@/components/attribution";
import { formatEventDateRange, formatVenueLine } from "@/lib/format";

interface CinematicHeroProps {
  event: HomepageEventDto;
}

function guestInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function CinematicHero({ event }: CinematicHeroProps) {
  const registerHref = event.registerUrl ?? "#register";
  const watchHref = "#programme";

  return (
    <section className="gah-home-hero" aria-labelledby="hero-title">
      <div className="gah-home-hero__backdrop" aria-hidden="true">
        <div className="gah-home-hero__glow" />
        <div className="gah-home-hero__grain" />
      </div>

      <div className="gah-home-hero__content">
        <Container>
          <Text variant="overline" accent inverse className="gah-animate-fade-in">
            {event.theme}
          </Text>

          <Text
            id="hero-title"
            variant="display-xl"
            inverse
            balance
            className="gah-animate-fade-up-cinematic gah-animate-delay-1"
            style={{ marginTop: "var(--gah-space-2)" }}
          >
            {event.title}
          </Text>

          {event.subtitle && (
            <Text
              variant="body-lg"
              inverse
              className="gah-animate-fade-up gah-animate-delay-2"
              style={{ marginTop: "var(--gah-space-2)", maxWidth: "540px", opacity: 0.85 }}
            >
              {event.subtitle}
            </Text>
          )}

          <div className="gah-home-hero__meta gah-animate-fade-up gah-animate-delay-3">
            <span className="gah-home-hero__meta-item">
              <time dateTime={event.startsAt}>
                {formatEventDateRange(event.startsAt, event.endsAt)}
              </time>
            </span>
            <span className="gah-home-hero__meta-item">{formatVenueLine(event.venue)}</span>
          </div>

          <div
            className="gah-home-hero__featured gah-animate-fade-up gah-animate-delay-4"
            role="group"
            aria-label={`Featured guest: ${event.featuredGuest.name}`}
          >
            <span className="gah-home-hero__featured-avatar" aria-hidden="true">
              {guestInitials(event.featuredGuest.name)}
            </span>
            <div>
              <Text variant="overline" inverse style={{ opacity: 0.7 }}>
                Featuring
              </Text>
              <Text variant="h3" inverse style={{ marginTop: "2px" }}>
                {event.featuredGuest.name}
              </Text>
              {event.featuredGuest.title && (
                <Text variant="body-sm" inverse style={{ opacity: 0.65 }}>
                  {event.featuredGuest.title}
                </Text>
              )}
            </div>
          </div>

          <HeroCTA
            dark
            hint="Limited seats · Early registration recommended"
            actions={
              <>
                <CtaLink
                  href={registerHref}
                  size="lg"
                  icon={<IconArrowRight />}
                  trackAs="register_click"
                >
                  Register Now
                </CtaLink>
                <CtaLink href={watchHref} variant="inverse" size="lg" trackAs="watch_click">
                  Watch Overview
                </CtaLink>
              </>
            }
          />
        </Container>
      </div>
    </section>
  );
}
