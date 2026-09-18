"use client";

import type { CampaignAttribution } from "@gah/types";
import { useEffect, useRef } from "react";

import { parseAttributionFromSearchParams } from "@/lib/attribution/parse-params";

import { useAttribution } from "./attribution-provider";

/**
 * Captures UTM / campaign params on landing, persists session via HTTP-only cookie,
 * and records a visit event once per browser session.
 */
export function AttributionCapture() {
  const { setAttribution, trackEvent } = useAttribution();
  const visitTracked = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function capture() {
      const params = new URLSearchParams(window.location.search);
      const attributionParams = parseAttributionFromSearchParams(params);

      const response = await fetch("/api/attribution/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...attributionParams,
          landingPath: window.location.pathname,
        }),
      });

      if (!response.ok || cancelled) return;

      const json = (await response.json()) as { data?: CampaignAttribution };
      if (json.data) {
        setAttribution(json.data);
      }

      if (!visitTracked.current) {
        visitTracked.current = true;
        await trackEvent("visit", {
          referrer: document.referrer || null,
          landingSearch: window.location.search || null,
          captured: Boolean(attributionParams),
        });
      }
    }

    capture();

    return () => {
      cancelled = true;
    };
  }, [setAttribution, trackEvent]);

  return null;
}
