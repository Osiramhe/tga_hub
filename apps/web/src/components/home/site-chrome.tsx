"use client";

import { useEffect, useState } from "react";

import { BottomMobileCTA, ButtonLink, IconArrowRight, Navigation, StickyHeroBar } from "@gah/ui";

interface SiteChromeProps {
  eventTitle: string;
  registerUrl: string;
}

export function SiteChrome({ eventTitle, registerUrl }: SiteChromeProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 80);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <Navigation
        brand="Assembly Hub"
        mark="G"
        scrolled={scrolled}
        links={[
          { label: "Programme", href: "#programme" },
          { label: "Guests", href: "#guests" },
          { label: "Logistics", href: "#logistics" },
          { label: "FAQ", href: "#faq", active: false },
        ]}
        actions={
          <ButtonLink href={registerUrl} variant="gold" size="sm">
            Register
          </ButtonLink>
        }
      />

      {scrolled && (
        <StickyHeroBar
          title={eventTitle}
          subtitle="Registration open"
          action={
            <ButtonLink href={registerUrl} size="sm" variant="gold">
              Register
            </ButtonLink>
          }
        />
      )}

      <BottomMobileCTA>
        <ButtonLink href={registerUrl} fullWidth size="lg" icon={<IconArrowRight />}>
          Register Now
        </ButtonLink>
      </BottomMobileCTA>
    </>
  );
}
