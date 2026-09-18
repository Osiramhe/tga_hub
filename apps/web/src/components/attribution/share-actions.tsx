"use client";

import { Button, Text } from "@gah/ui";
import { useCallback, useState } from "react";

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
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    const url = shareUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url });
        await trackEvent("native_share", { url });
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
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--gah-space-2)" }}>
      <Text variant="h3">Share this gathering</Text>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--gah-space-1)" }}>
        <Button variant="secondary" size="md" onClick={handleWhatsApp}>
          WhatsApp
        </Button>
        <Button variant="secondary" size="md" onClick={handleNativeShare}>
          Share
        </Button>
        <Button variant="ghost" size="md" onClick={handleCopyLink}>
          {copied ? "Copied!" : "Copy Link"}
        </Button>
      </div>
    </div>
  );
}
