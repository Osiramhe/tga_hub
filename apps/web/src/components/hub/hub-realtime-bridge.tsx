"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";

interface HubRealtimeBridgeProps {
  eventSlug?: string;
  pollIntervalMs?: number;
}

export function HubRealtimeBridge({
  eventSlug = DEFAULT_EVENT_SLUG,
  pollIntervalMs = 60_000,
}: HubRealtimeBridgeProps) {
  const router = useRouter();
  const lastRefresh = useRef(0);

  const refresh = () => {
    const now = Date.now();
    if (now - lastRefresh.current < 2000) return;
    lastRefresh.current = now;
    router.refresh();
  };

  useEffect(() => {
    let source: EventSource | null = null;
    try {
      source = new EventSource(`/api/hub/stream/${eventSlug}`);
      source.onmessage = () => refresh();
      source.onerror = () => {
        source?.close();
        source = null;
      };
    } catch {
      source = null;
    }

    const poll = window.setInterval(() => refresh(), pollIntervalMs);

    return () => {
      source?.close();
      window.clearInterval(poll);
    };
  }, [eventSlug, pollIntervalMs, router]);

  return null;
}
