"use client";

import { useCallback, useState } from "react";

import { useAttribution } from "@/components/attribution";
import { MaterialIcon } from "@/components/stitch/icon";
import { trackAnalytics } from "@/lib/analytics";
import { appendAttributionToUrl } from "@/lib/attribution/append-attribution";

interface HubShareActionsProps {
  shareTitle: string;
  shareText: string;
  /** Path to share (defaults to site home). */
  sharePath?: string;
  layout?: "stack" | "grid";
}

export function HubShareActions({
  shareTitle,
  shareText,
  sharePath = "/",
  layout = "grid",
}: HubShareActionsProps) {
  const { attribution, trackEvent } = useAttribution();
  const [copied, setCopied] = useState(false);

  const shareUrl = useCallback(() => {
    if (typeof window === "undefined") return sharePath;
    const origin = window.location.origin;
    return appendAttributionToUrl(`${origin}${sharePath}`, attribution);
  }, [attribution, sharePath]);

  const trackShare = async (
    event: "whatsapp_share" | "native_share" | "copy_link",
    url: string,
  ) => {
    await trackAnalytics(event, { surface: "hub_share" });
    await trackEvent(event, { url, surface: "hub_share" });
  };

  const handleWhatsApp = async () => {
    const url = shareUrl();
    const text = encodeURIComponent(`${shareText}\n${url}`);
    await trackShare("whatsapp_share", url);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    const url = shareUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url });
        await trackShare("native_share", url);
      } catch {
        /* cancelled */
      }
    } else {
      await handleCopyLink();
    }
  };

  const handleCopyLink = async () => {
    const url = shareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      await trackShare("copy_link", url);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* blocked */
    }
  };

  const gridClass =
    layout === "stack" ? "flex flex-col gap-3" : "grid grid-cols-1 gap-3 sm:grid-cols-3";

  return (
    <div className={gridClass}>
      <button
        type="button"
        onClick={() => void handleWhatsApp()}
        className="font-label-caps text-label-caps bg-secondary text-on-secondary hover:bg-secondary-fixed flex items-center justify-center gap-2 rounded-lg px-4 py-3 font-bold uppercase tracking-wider"
      >
        <MaterialIcon name="chat" className="text-lg" />
        WhatsApp
      </button>
      <button
        type="button"
        onClick={() => void handleNativeShare()}
        className="font-label-caps text-label-caps bg-surface-container-high text-on-surface hover:bg-surface-container-highest flex items-center justify-center gap-2 rounded-lg px-4 py-3 font-semibold uppercase tracking-wider"
      >
        <MaterialIcon name="share" className="text-lg" />
        Share
      </button>
      <button
        type="button"
        onClick={() => void handleCopyLink()}
        className="font-label-caps text-label-caps border-outline-variant text-on-surface flex items-center justify-center gap-2 rounded-lg border px-4 py-3 font-semibold uppercase tracking-wider"
      >
        <MaterialIcon name="link" className="text-lg" />
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}
