const BLOCKED_PROTOCOLS = ["javascript:", "data:", "vbscript:", "file:"];

export function normalizeDestination(raw: string, publicAppUrl: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("Destination URL is required");
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("Invalid destination URL");
  }

  const protocol = parsed.protocol.toLowerCase();
  if (BLOCKED_PROTOCOLS.some((p) => protocol.startsWith(p))) {
    throw new Error("Destination protocol is not allowed");
  }

  if (protocol !== "https:" && protocol !== "http:") {
    throw new Error("Only HTTP(S) destinations are allowed");
  }

  if (process.env.NODE_ENV === "production" && protocol !== "https:") {
    throw new Error("HTTPS is required for external destinations in production");
  }

  const baseHost = new URL(publicAppUrl).hostname;
  const allowedHosts = (process.env.ALLOWED_REDIRECT_HOSTS ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

  const host = parsed.hostname.toLowerCase();
  const sameSite = host === baseHost.toLowerCase();
  if (!sameSite && allowedHosts.length > 0 && !allowedHosts.includes(host)) {
    throw new Error("Destination host is not allowed");
  }

  return parsed.toString();
}

export function buildPublicGoUrl(publicAppUrl: string, slug: string): string {
  const base = publicAppUrl.replace(/\/$/, "");
  return `${base}/go/${slug}`;
}
