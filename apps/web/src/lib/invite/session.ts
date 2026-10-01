import {
  ACTIVE_INVITE_STORAGE_KEY,
  INVITE_OPENED_SESSION_KEY,
  REFERRAL_CONTEXT_KEY,
} from "./constants";

export interface ReferralContext {
  inviteId: string;
  referrerId: string;
  campaign: string;
  source: string;
}

export function storeReferralContext(context: ReferralContext): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(REFERRAL_CONTEXT_KEY, JSON.stringify(context));
}

export function getReferralContext(): ReferralContext | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(REFERRAL_CONTEXT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ReferralContext;
  } catch {
    return null;
  }
}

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
