import type {
  CreateInviteInput,
  CreateInviteResponse,
  InviteRecord,
  TrackInviteResponse,
} from "@gah/types";

/** Client-safe BFF calls — no server env imports. */

export async function createInviteViaBff(input: CreateInviteInput): Promise<InviteRecord> {
  const response = await fetch("/api/invites/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`Failed to create invite (${response.status})`);
  }

  const json = (await response.json()) as CreateInviteResponse;
  return json.data;
}

export async function trackInviteOpenedViaBff(
  inviteId: string,
  metadata?: Record<string, unknown>,
): Promise<TrackInviteResponse | null> {
  const pagePath =
    typeof window !== "undefined"
      ? `${window.location.pathname}${window.location.search}`
      : undefined;

  const response = await fetch("/api/invites/open", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      inviteId,
      pagePath,
      metadata: { ...metadata, pagePath },
    }),
  });

  if (!response.ok) return null;
  return (await response.json()) as TrackInviteResponse;
}

export async function trackInviteConvertedViaBff(
  inviteId: string,
  metadata?: Record<string, unknown>,
): Promise<TrackInviteResponse | null> {
  const response = await fetch("/api/invites/convert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ inviteId, metadata }),
  });

  if (!response.ok) return null;
  return (await response.json()) as TrackInviteResponse;
}
