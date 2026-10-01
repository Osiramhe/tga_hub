import type { InviteShareSource, InviteUrlParams } from "@gah/types";

import { getPublicAppUrl } from "@/lib/public-env";

export function buildInviteUrl(
  params: InviteUrlParams,
  options?: { baseUrl?: string; path?: string },
): string {
  const base = options?.baseUrl ?? getPublicAppUrl();
  const parsed = new URL(options?.path ?? "/", base);

  parsed.searchParams.set("referrer", params.referrer);
  parsed.searchParams.set("campaign", params.campaign);
  parsed.searchParams.set("source", params.source);
  parsed.searchParams.set("invite_id", params.invite_id);

  return parsed.toString();
}

export function buildInviteUrlFromRecord(
  invite: {
    inviteId: string;
    referrerId: string;
    campaign: string;
    landingPath?: string;
  },
  source: InviteShareSource | string,
): string {
  return buildInviteUrl(
    {
      referrer: invite.referrerId,
      campaign: invite.campaign,
      source,
      invite_id: invite.inviteId,
    },
    { path: invite.landingPath ?? "/" },
  );
}
