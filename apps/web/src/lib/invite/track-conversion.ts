import { trackAnalytics } from "@/lib/analytics";

import { trackInviteConvertedViaBff } from "./api-client";
import { getActiveInviteId } from "./session";

export async function trackInviteConversion(
  trackEvent: (eventType: "invite_converted", metadata?: Record<string, unknown>) => Promise<void>,
  metadata?: Record<string, unknown>,
): Promise<void> {
  const inviteId = getActiveInviteId();
  if (!inviteId) return;

  await trackInviteConvertedViaBff(inviteId, metadata);
  await trackAnalytics("invite_converted", { invite_id: inviteId, ...metadata });
  await trackEvent("invite_converted", { invite_id: inviteId, ...metadata });
}
