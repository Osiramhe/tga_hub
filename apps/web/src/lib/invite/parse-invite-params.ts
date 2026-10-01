import type { InviteUrlParams } from "@gah/types";

export function parseInviteFromSearchParams(params: URLSearchParams): InviteUrlParams | null {
  const invite_id = params.get("invite_id");
  const referrer = params.get("referrer");
  const campaign = params.get("campaign");
  const source = params.get("source");

  if (!invite_id || !referrer || !campaign) {
    return null;
  }

  return {
    invite_id,
    referrer,
    campaign,
    source: source ?? "direct",
  };
}
