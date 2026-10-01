export const INVITE_EVENT_TYPES = ["invite_created", "invite_opened", "invite_converted"] as const;

export type InviteEventType = (typeof INVITE_EVENT_TYPES)[number];
