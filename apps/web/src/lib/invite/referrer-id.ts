import { REFERRER_STORAGE_KEY } from "./constants";

function generateReferrerId(): string {
  const random = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  return `ref_${random}`;
}

/** Stable anonymous referrer id for viral invite attribution */
export function getOrCreateReferrerId(): string {
  if (typeof window === "undefined") {
    return "server";
  }

  const existing = window.localStorage.getItem(REFERRER_STORAGE_KEY);
  if (existing) return existing;

  const created = generateReferrerId();
  window.localStorage.setItem(REFERRER_STORAGE_KEY, created);
  return created;
}
