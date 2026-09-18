"use client";

import { useEffect } from "react";

import { useAttribution } from "@/components/attribution/attribution-provider";
import { bindAnalyticsTracker, trackAnalytics } from "@/lib/analytics";

export function AnalyticsBridge() {
  const { trackEvent } = useAttribution();

  useEffect(() => {
    bindAnalyticsTracker(trackEvent);
    void trackAnalytics("hub_view");
  }, [trackEvent]);

  return null;
}
