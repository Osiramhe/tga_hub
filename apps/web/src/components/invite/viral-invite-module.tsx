"use client";

import type { InviteRecord } from "@gah/types";
import { useEffect, useRef, useState } from "react";

import { useAttribution } from "@/components/attribution";
import { MaterialIcon } from "@/components/stitch/icon";
import { trackAnalytics } from "@/lib/analytics";
import { createInviteViaBff } from "@/lib/invite/api-client";
import { getOrCreateReferrerId } from "@/lib/invite/referrer-id";

import { InviteSuccessScreen } from "./invite-success-screen";

interface ViralInviteModuleProps {
  campaign: string;
  eventTitle: string;
  tagline: string;
  scripture: string;
}

export function ViralInviteModule({
  campaign,
  eventTitle,
  tagline,
  scripture,
}: ViralInviteModuleProps) {
  const { trackEvent } = useAttribution();
  const [referrerName, setReferrerName] = useState("");
  const [invite, setInvite] = useState<InviteRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inviteViewTracked = useRef(false);

  useEffect(() => {
    if (inviteViewTracked.current) return;
    inviteViewTracked.current = true;
    void trackAnalytics("invite_started", { campaign, surface: "invite_page" });
    void trackEvent("invite_started", { campaign, surface: "invite_page" });
  }, [campaign, trackEvent]);

  const shareTitle = `${eventTitle} 2026 | ${tagline}`;
  const shareText = `Join me at ${eventTitle} 2026 with Apostle Joshua Selman. Theme: ${tagline}. ${scripture}`;

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);

    const referrerId = getOrCreateReferrerId();
    await trackAnalytics("invite_started", { campaign, referrer: referrerId });
    await trackEvent("invite_started", { campaign, referrer: referrerId, source: "direct" });

    try {
      const created = await createInviteViaBff({
        referrerId,
        campaign,
        source: "direct",
        referrerName: referrerName.trim() || null,
        landingPath: "/",
      });

      setInvite(created);
      await trackAnalytics("invite_click", {
        invite_id: created.inviteId,
        campaign,
        referrer: referrerId,
      });
      await trackEvent("invite_created", {
        invite_id: created.inviteId,
        campaign,
        referrer: referrerId,
        source: "direct",
      });
    } catch {
      setError("Could not generate your invite link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (invite) {
    return (
      <InviteSuccessScreen
        invite={invite}
        shareTitle={shareTitle}
        shareText={shareText}
        tagline={tagline}
        scripture={scripture}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="bg-surface-container-low relative overflow-hidden rounded-3xl p-8 shadow-xl sm:p-10">
        <div className="bg-primary/10 pointer-events-none absolute left-1/2 top-0 -z-10 h-72 w-72 -translate-x-1/2 rounded-full blur-3xl" />

        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 inline-flex items-center gap-2">
            <MaterialIcon name="diversity_3" className="text-primary text-xl" />
            <span className="font-label-caps text-label-caps text-primary uppercase tracking-[0.2em]">
              Viral Invitation Engine
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface mb-3">
            Generate Your Personal Invite Link
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-lg leading-relaxed">
            Create a tracked invitation URL with your referrer ID, campaign, and unique invite code
            — then share via WhatsApp, native share, or copy link.
          </p>
        </div>

        <div className="mx-auto max-w-md space-y-4">
          <label className="block text-left">
            <span className="font-label-caps text-label-caps text-outline mb-2 block uppercase tracking-wider">
              Your Name (Optional)
            </span>
            <input
              type="text"
              value={referrerName}
              onChange={(e) => setReferrerName(e.target.value)}
              placeholder="Delegate name for your pass preview"
              className="bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder:text-outline focus:ring-primary w-full rounded-lg px-4 py-3 shadow-inner focus:outline-none focus:ring-1"
            />
          </label>

          {error && (
            <p className="font-body-sm text-body-sm text-error text-center" role="alert">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGenerate()}
            className="from-primary via-primary-fixed to-primary-container text-on-primary font-label-md text-label-md flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r px-8 py-4 font-bold uppercase tracking-[0.08em] shadow-lg transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <MaterialIcon name="auto_awesome" className="text-lg" />
            {loading ? "Generating…" : "Generate My Invite Link"}
          </button>
        </div>

        <div className="border-surface-container-high mt-8 grid grid-cols-1 gap-4 border-t pt-6 text-center sm:grid-cols-3">
          {[
            { icon: "chat", label: "WhatsApp", desc: "One-tap share with tracked URL" },
            { icon: "share", label: "Native Share", desc: "Device share sheet integration" },
            { icon: "link", label: "Copy Link", desc: "Clipboard with invite_id params" },
          ].map((item) => (
            <div key={item.label} className="bg-surface-container-lowest/60 rounded-xl p-4">
              <MaterialIcon name={item.icon} className="text-primary mb-2 text-2xl" />
              <p className="font-label-md text-label-md text-on-surface">{item.label}</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
