"use client";

import type { AttributionEventType, CampaignAttribution } from "@gah/types";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { appendAttributionToUrl } from "@/lib/attribution/append-attribution";

interface AttributionContextValue {
  attribution: CampaignAttribution | null;
  setAttribution: (attribution: CampaignAttribution | null) => void;
  withAttribution: (url: string) => string;
  trackEvent: (
    eventType: AttributionEventType,
    metadata?: Record<string, unknown>,
  ) => Promise<void>;
}

const AttributionContext = createContext<AttributionContextValue | null>(null);

export function AttributionProvider({
  initialAttribution,
  children,
}: {
  initialAttribution: CampaignAttribution | null;
  children: ReactNode;
}) {
  const [attribution, setAttribution] = useState<CampaignAttribution | null>(initialAttribution);

  const withAttribution = useCallback(
    (url: string) => appendAttributionToUrl(url, attribution),
    [attribution],
  );

  const trackEvent = useCallback(
    async (eventType: AttributionEventType, metadata?: Record<string, unknown>) => {
      try {
        await fetch("/api/attribution/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventType,
            pagePath: typeof window !== "undefined" ? window.location.pathname : undefined,
            metadata,
          }),
        });
      } catch {
        /* non-blocking */
      }
    },
    [],
  );

  const value = useMemo(
    () => ({
      attribution,
      setAttribution,
      withAttribution,
      trackEvent,
    }),
    [attribution, withAttribution, trackEvent],
  );

  return <AttributionContext.Provider value={value}>{children}</AttributionContext.Provider>;
}

export function useAttribution() {
  const ctx = useContext(AttributionContext);
  if (!ctx) {
    throw new Error("useAttribution must be used within AttributionProvider");
  }
  return ctx;
}

/** Client-side read of current attribution from context */
export function useCampaignAttribution(): CampaignAttribution | null {
  return useAttribution().attribution;
}
