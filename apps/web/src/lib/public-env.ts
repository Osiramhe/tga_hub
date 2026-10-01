/** Client-safe access to NEXT_PUBLIC_* vars (inlined by Next.js). */

export function getPublicAppUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return "http://localhost:3000";
}

export function getPublicApiUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";
}

/** Optional external registration URL until set on the event in the API. */
export function publicRegistrationUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_REGISTRATION_URL?.trim();
  return value || null;
}
