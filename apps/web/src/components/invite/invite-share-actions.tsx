"use client";

import type { InviteRecord, InviteShareSource } from "@gah/types";
import { useCallback, useState } from "react";

import { useAttribution } from "@/components/attribution";
import { MaterialIcon } from "@/components/stitch/icon";
import { trackAnalytics } from "@/lib/analytics";
import { buildInviteUrlFromRecord } from "@/lib/invite/build-invite-url";

interface InviteShareActionsProps {
  invite: InviteRecord;
  shareTitle: string;
  shareText: string;
  layout?: "stack" | "row";
}

export function InviteShareActions({
  invite,
  shareTitle,
  shareText,
  layout = "row",
}: InviteShareActionsProps) {
  const { trackEvent } = useAttribution();
  const [copied, setCopied] = useState(false);

  const inviteUrl = useCallback(
    (source: InviteShareSource | string) =>
      buildInviteUrlFromRecord(
        {
          inviteId: invite.inviteId,
          referrerId: invite.referrerId,
          campaign: invite.campaign,
          landingPath: invite.landingPath,
        },
        source,
      ),
    [invite],
  );

  const trackShare = async (source: InviteShareSource, url: string) => {
    const analyticsMap = {
      whatsapp: "whatsapp_share",
      native_share: "native_share",
      copy_link: "copy_link",
    } as const;

    const event = analyticsMap[source as keyof typeof analyticsMap];
    if (event) {
      await trackAnalytics(event, { invite_id: invite.inviteId, source });
      await trackEvent(event, { invite_id: invite.inviteId, source, url });
    }
  };

  const handleWhatsApp = async () => {
    const url = inviteUrl("whatsapp");
    const text = encodeURIComponent(`${shareText}\n${url}`);
    await trackShare("whatsapp", url);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    const url = inviteUrl("native_share");
    await trackAnalytics("invite_click", { invite_id: invite.inviteId });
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
    const url = inviteUrl("copy_link");
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      await trackShare("copy_link", url);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* blocked */
    }
  };

  const containerClass =
    layout === "stack" ? "flex flex-col gap-3 w-full" : "flex flex-wrap gap-3 w-full";

  return (
    <div className={containerClass}>
      <button
        type="button"
        onClick={() => void handleWhatsApp()}
        className="bg-tertiary-container text-on-tertiary font-label-md text-label-md flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-bold uppercase tracking-wider shadow-md transition-all hover:brightness-110"
      >
        <MaterialIcon name="chat" className="text-lg" />
        Share via WhatsApp
      </button>
      <button
        type="button"
        onClick={() => void handleNativeShare()}
        className="bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold uppercase tracking-wider shadow-sm transition-all"
      >
        <MaterialIcon name="share" className="text-lg" />
        Share Invitation
      </button>
      <button
        type="button"
        onClick={() => void handleCopyLink()}
        className="bg-surface-container-lowest hover:bg-surface-container-high text-on-surface-variant hover:text-primary font-label-md text-label-md flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold uppercase tracking-wider shadow-inner transition-all"
      >
        <MaterialIcon name="link" className="text-lg" />
        {copied ? "Link Copied!" : "Copy Link"}
      </button>
    </div>
  );
}
