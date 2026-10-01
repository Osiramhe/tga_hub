"use client";

import { useEffect, useRef } from "react";

import { useAttribution } from "@/components/attribution";
import { trackAnalytics } from "@/lib/analytics";
import { trackInviteOpenedViaBff } from "@/lib/invite/api-client";
import { parseInviteFromSearchParams } from "@/lib/invite/parse-invite-params";
import {
  hasTrackedInviteOpen,
  markInviteOpened,
  storeActiveInviteId,
  storeReferralContext,
} from "@/lib/invite/session";

/**
 * Detects personal invite URLs on landing and tracks invite_opened once per session.
 */
export function InviteOpenTracker() {
  const { trackEvent } = useAttribution();
  const trackedRef = useRef(false);

  useEffect(() => {
    if (trackedRef.current) return;

    const params = new URLSearchParams(window.location.search);
    const inviteParams = parseInviteFromSearchParams(params);
    if (!inviteParams) return;

    storeActiveInviteId(inviteParams.invite_id);
    storeReferralContext({
      inviteId: inviteParams.invite_id,
      referrerId: inviteParams.referrer,
      campaign: inviteParams.campaign,
      source: inviteParams.source,
    });

    if (hasTrackedInviteOpen(inviteParams.invite_id)) return;
    trackedRef.current = true;

    markInviteOpened(inviteParams.invite_id);

    void (async () => {
      await trackInviteOpenedViaBff(inviteParams.invite_id, {
        referrer: inviteParams.referrer,
        campaign: inviteParams.campaign,
        source: inviteParams.source,
      });
      await trackAnalytics("invite_opened", {
        invite_id: inviteParams.invite_id,
        referrer: inviteParams.referrer,
        campaign: inviteParams.campaign,
        source: inviteParams.source,
      });
      await trackEvent("invite_opened", {
        invite_id: inviteParams.invite_id,
        referrer: inviteParams.referrer,
        campaign: inviteParams.campaign,
        source: inviteParams.source,
      });
    })();
  }, [trackEvent]);

  return null;
}
