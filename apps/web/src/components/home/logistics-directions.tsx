"use client";

import { CtaLink } from "@/components/attribution";

export function LogisticsDirections({ href }: { href: string }) {
  return (
    <CtaLink
      href={href}
      variant="gold"
      size="lg"
      target="_blank"
      rel="noopener noreferrer"
      trackAs="directions"
    >
      Get Directions
    </CtaLink>
  );
}
