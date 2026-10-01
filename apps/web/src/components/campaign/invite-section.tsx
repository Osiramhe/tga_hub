"use client";

import { useCallback, useState } from "react";

import Link from "next/link";

import { useAttribution } from "@/components/attribution";
import { MaterialIcon } from "@/components/stitch/icon";
import { createInviteViaBff } from "@/lib/invite/api-client";
import { buildInviteUrlFromRecord } from "@/lib/invite/build-invite-url";
import { getOrCreateReferrerId } from "@/lib/invite/referrer-id";
import { trackAnalytics } from "@/lib/analytics";

interface InviteSectionProps {
  eventTitle: string;
  tagline: string;
  scripture: string;
}

export function InviteSection({ eventTitle, tagline, scripture }: InviteSectionProps) {
  const { trackEvent } = useAttribution();
  const [copied, setCopied] = useState(false);
  const [personalUrl, setPersonalUrl] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const campaign = "general-assembly-2026";

  const shareUrl = useCallback(async () => {
    if (personalUrl) return personalUrl;

    const referrerId = getOrCreateReferrerId();
    const invite = await createInviteViaBff({
      referrerId,
      campaign,
      source: "direct",
      landingPath: "/",
    });

    await trackEvent("invite_created", {
      invite_id: invite.inviteId,
      referrer: referrerId,
      campaign,
    });

    const url = buildInviteUrlFromRecord(invite, "direct");
    setPersonalUrl(url);
    return url;
  }, [campaign, personalUrl, trackEvent]);

  const shareText = `Join me at ${eventTitle} — ${tagline}. ${scripture}`;

  const handleWhatsApp = async () => {
    setGenerating(true);
    const url = await shareUrl();
    setGenerating(false);
    const text = encodeURIComponent(`${shareText}\n${url}`);
    void trackEvent("whatsapp_share", { url });
    void trackAnalytics("whatsapp_share", { url });
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    setGenerating(true);
    const url = await shareUrl();
    setGenerating(false);
    void trackAnalytics("invite_click");
    if (navigator.share) {
      try {
        await navigator.share({ title: eventTitle, text: shareText, url });
        await trackEvent("native_share", { url });
      } catch {
        /* cancelled */
      }
    } else {
      await handleCopyLink();
    }
  };

  const handleCopyLink = async () => {
    setGenerating(true);
    const url = await shareUrl();
    setGenerating(false);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      await trackEvent("copy_link", { url });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* blocked */
    }
  };

  return (
    <section id="invite" className="bg-surface-container w-full py-16 shadow-sm lg:py-24">
      <div className="px-gutter-sm lg:px-gutter-lg mx-auto flex w-full max-w-7xl flex-col items-center gap-12 lg:flex-row">
        <div className="flex flex-1 flex-col">
          <div className="mb-4 inline-flex items-center gap-2">
            <MaterialIcon name="diversity_3" className="text-primary text-xl" />
            <span className="font-label-caps text-label-caps text-primary uppercase tracking-[0.2em]">
              Sacred Invitation
            </span>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-4">
            &ldquo;Someone Needs to Be in the Room.&rdquo;
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-6 leading-relaxed">
            The destiny of an entire family, ministry, or enterprise can change through an
            invitation. Do not come alone. Generate your branded digital pass and invite your
            network to The General Assembly 2026.
          </p>
          <div className="mb-4 flex flex-wrap gap-3">
            <Link
              href="/invite"
              className="from-primary via-primary-fixed to-primary-container text-on-primary font-label-md text-label-md flex items-center gap-2 rounded-lg bg-gradient-to-r px-6 py-3 font-bold uppercase tracking-wider shadow-md transition-all"
            >
              <MaterialIcon name="auto_awesome" className="text-lg" />
              Generate Personal Invite
            </Link>
          </div>

          <div className="mb-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={generating}
              onClick={() => void handleWhatsApp()}
              className="bg-tertiary-container text-on-tertiary font-label-md text-label-md flex items-center gap-2 rounded-lg px-6 py-3 font-bold uppercase tracking-wider shadow-md transition-all hover:brightness-110"
            >
              <MaterialIcon name="chat" className="text-lg" />
              Share via WhatsApp
            </button>
            <button
              type="button"
              disabled={generating}
              onClick={() => void handleNativeShare()}
              className="bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md flex items-center gap-2 rounded-lg px-5 py-3 font-semibold uppercase tracking-wider shadow-sm transition-all"
            >
              <MaterialIcon name="share" className="text-lg" />
              Share Invitation
            </button>
            <button
              type="button"
              disabled={generating}
              onClick={() => void handleCopyLink()}
              className="bg-surface-container-lowest hover:bg-surface-container-high text-on-surface-variant hover:text-primary font-label-md text-label-md flex items-center gap-2 rounded-lg px-5 py-3 font-semibold uppercase tracking-wider shadow-inner transition-all"
            >
              <MaterialIcon name="link" className="text-lg" />
              {copied ? "Link Copied!" : "Copy Link"}
            </button>
          </div>
        </div>

        <aside className="w-full shrink-0 lg:w-96" aria-label="Digital delegate pass preview">
          <div className="bg-surface-container-lowest relative overflow-hidden rounded-2xl p-6 shadow-2xl">
            <div className="from-primary via-primary-fixed to-primary-container absolute inset-x-0 top-0 h-1.5 w-full bg-gradient-to-r" />
            <div className="mb-6 flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <MaterialIcon name="workspace_premium" className="text-primary" />
                <span className="font-label-caps text-label-caps text-on-surface font-bold uppercase tracking-wider">
                  OFFICIAL PASS
                </span>
              </div>
              <span className="font-code-sm text-code-sm text-primary font-bold">#GA26-CONV</span>
            </div>
            <div className="mb-6">
              <span className="font-label-caps text-label-caps text-outline block uppercase tracking-wider">
                CONVOCATION THEME
              </span>
              <h4 className="font-headline-sm text-headline-sm text-primary mt-1 font-bold">
                {tagline}
              </h4>
              <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 block">
                {scripture} • {eventTitle}
              </span>
            </div>
            <div className="bg-surface-container-low mb-6 flex items-center gap-3 rounded-xl p-4">
              <div className="bg-surface-container-high text-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
                <MaterialIcon name="account_circle" className="text-2xl" />
              </div>
              <div className="flex min-w-0 flex-col">
                <span className="font-label-md text-label-md text-on-surface truncate font-bold">
                  General Delegate Pass
                </span>
                <span className="font-code-sm text-code-sm text-on-surface-variant truncate">
                  Global Assembly Access
                </span>
              </div>
            </div>
            <div className="bg-surface-container flex flex-col items-center gap-1.5 rounded-lg p-3">
              <span className="font-code-sm text-code-sm text-outline uppercase tracking-widest">
                ACCREDITATION • ADMISSION GUARANTEED
              </span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
