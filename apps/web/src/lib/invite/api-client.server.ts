import type { CreateInviteInput, CreateInviteResponse, InviteRecord } from "@gah/types";

import { env } from "@/env";

const API = env.NEXT_PUBLIC_API_URL;

/** Server-side direct API calls (route handlers only). */
export async function createInvite(input: CreateInviteInput): Promise<InviteRecord> {
  const response = await fetch(`${API}/invites`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`Failed to create invite (${response.status})`);
  }

  const json = (await response.json()) as CreateInviteResponse;
  return json.data;
}

export async function trackInviteOpened(
  inviteId: string,
  metadata?: Record<string, unknown>,
): Promise<void> {
  await fetch(`${API}/invites/open`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ inviteId, metadata }),
  });
}

export async function trackInviteConverted(
  inviteId: string,
  metadata?: Record<string, unknown>,
): Promise<void> {
  await fetch(`${API}/invites/convert`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ inviteId, metadata }),
  });
}
