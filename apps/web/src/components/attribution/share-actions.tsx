"use client";

import { Button, ButtonLink } from "@gah/ui";
import { useCallback, useState } from "react";

import { trackAnalytics } from "@/lib/analytics";
import { appendAttributionToUrl } from "@/lib/attribution/append-attribution";

import { useAttribution } from "./attribution-provider";

interface ShareActionsProps {
  shareTitle: string;
  shareText?: string;
}

export function ShareActions({ shareTitle, shareText }: ShareActionsProps) {
  const { attribution, trackEvent } = useAttribution();
  const [copied, setCopied] = useState(false);

  const shareUrl = useCallback(() => {
    if (typeof window === "undefined") return "";
    return appendAttributionToUrl(window.location.href.split("?")[0] ?? "", attribution);
  }, [attribution]);

  const handleWhatsApp = () => {
    const url = shareUrl();
    const text = encodeURIComponent(`${shareText ?? shareTitle}\n${url}`);
    void trackEvent("whatsapp_share", { url });
    void trackAnalytics("whatsapp_share", { url });
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    const url = shareUrl();
    void trackAnalytics("invite_click");
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url });
        await trackEvent("native_share", { url });
        await trackAnalytics("native_share", { url });
      } catch {
        /* user cancelled */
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
      await trackEvent("copy_link", { url });
      await trackAnalytics("copy_link", { url });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--gah-space-1)" }}>
      <Button variant="campaign" size="lg" fullWidth onClick={handleWhatsApp}>
        Invite on WhatsApp
      </Button>
      <Button variant="campaign-outline" size="lg" fullWidth onClick={handleNativeShare}>
        Share
      </Button>
      <ButtonLink
        href="#"
        variant="ghost"
        size="md"
        onClick={(event) => {
          event.preventDefault();
          void handleCopyLink();
        }}
        style={{ color: "var(--gah-color-ivory-warm)", opacity: 0.85 }}
      >
        {copied ? "Invite Link Copied" : "Copy Invite Link"}
      </ButtonLink>
    </div>
  );
}
