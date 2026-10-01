import { ACTIVE_INVITE_STORAGE_KEY, INVITE_OPENED_SESSION_KEY } from "./constants";

export function storeActiveInviteId(inviteId: string): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(ACTIVE_INVITE_STORAGE_KEY, inviteId);
}

export function getActiveInviteId(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(ACTIVE_INVITE_STORAGE_KEY);
}

export function markInviteOpened(inviteId: string): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(INVITE_OPENED_SESSION_KEY, inviteId);
}

export function hasTrackedInviteOpen(inviteId: string): boolean {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(INVITE_OPENED_SESSION_KEY) === inviteId;
}
