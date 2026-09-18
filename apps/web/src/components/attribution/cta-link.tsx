"use client";

import { ButtonLink, type ButtonLinkProps } from "@gah/ui";
import type { AttributionEventType } from "@gah/types";

import { useAttribution } from "./attribution-provider";

export interface CtaLinkProps extends Omit<ButtonLinkProps, "href"> {
  href: string;
  trackAs: AttributionEventType;
  trackMetadata?: Record<string, unknown>;
}

/** Link CTA that auto-appends attribution params and tracks clicks */
export function CtaLink({ href, trackAs, trackMetadata, onClick, ...props }: CtaLinkProps) {
  const { withAttribution, trackEvent } = useAttribution();
  const attributedHref = withAttribution(href);

  return (
    <ButtonLink
      href={attributedHref}
      {...props}
      onClick={(event) => {
        void trackEvent(trackAs, { href: attributedHref, ...trackMetadata });
        onClick?.(event);
      }}
    />
  );
}
