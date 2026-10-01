export const INVITE_EVENT_TYPES = ["invite_created", "invite_opened", "invite_converted"] as const;

export type InviteEventType = (typeof INVITE_EVENT_TYPES)[number];

export const INVITE_SHARE_SOURCES = ["whatsapp", "native_share", "copy_link", "direct"] as const;

export type InviteShareSource = (typeof INVITE_SHARE_SOURCES)[number];

/** Query params embedded in personal invite URLs */
export interface InviteUrlParams {
  referrer: string;
  campaign: string;
  source: InviteShareSource | string;
  invite_id: string;
}

export interface CreateInviteInput {
  referrerId: string;
  campaign: string;
  source?: InviteShareSource | string;
  referrerName?: string | null;
  landingPath?: string | null;
}

export interface InviteRecord {
  id: string;
  inviteId: string;
  referrerId: string;
  campaign: string;
  source: string;
  inviteUrl: string;
  referrerName: string | null;
  landingPath: string;
  openCount: number;
  openedAt: string | null;
  convertedAt: string | null;
  createdAt: string;
}

export interface CreateInviteResponse {
  success: boolean;
  data: InviteRecord;
}

export interface TrackInviteResponse {
  success: boolean;
  data: { tracked: true; eventId: string };
}
