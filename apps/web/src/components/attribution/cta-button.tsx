"use client";

import { Button, type ButtonProps } from "@gah/ui";
import type { AttributionEventType } from "@gah/types";

import { useAttribution } from "./attribution-provider";

export interface CtaButtonProps extends ButtonProps {
  trackAs: AttributionEventType;
  trackMetadata?: Record<string, unknown>;
}

/** Button CTA that tracks attribution events on click */
export function CtaButton({ trackAs, trackMetadata, onClick, ...props }: CtaButtonProps) {
  const { trackEvent } = useAttribution();

  return (
    <Button
      {...props}
      onClick={(event) => {
        void trackEvent(trackAs, trackMetadata);
        onClick?.(event);
      }}
    />
  );
}
