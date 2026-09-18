"use client";

import { useEffect, useState } from "react";

import { BottomMobileCTA, IconArrowRight, Navigation, StickyHeroBar } from "@gah/ui";

import { CtaLink } from "@/components/attribution";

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
          <CtaLink href={registerUrl} variant="gold" size="sm" trackAs="register_click">
            Register
          </CtaLink>
        }
      />

      {scrolled && (
        <StickyHeroBar
          title={eventTitle}
          subtitle="Registration open"
          action={
            <CtaLink href={registerUrl} size="sm" variant="gold" trackAs="register_click">
              Register
            </CtaLink>
          }
        />
      )}

      <BottomMobileCTA>
        <CtaLink
          href={registerUrl}
          fullWidth
          size="lg"
          icon={<IconArrowRight />}
          trackAs="register_click"
        >
          Register Now
        </CtaLink>
      </BottomMobileCTA>
    </>
  );
}
