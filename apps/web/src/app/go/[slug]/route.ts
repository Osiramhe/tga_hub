import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import { env } from "@/env";
import { ATTRIBUTION_COOKIE_MAX_AGE, ATTRIBUTION_COOKIE_NAME } from "@/lib/attribution/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(ATTRIBUTION_COOKIE_NAME)?.value;
  const search = request.nextUrl.searchParams;

  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/public/tracking/resolve`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      slug,
      sessionToken,
      qrId: search.get("qr") ?? undefined,
      utmSource: search.get("utm_source"),
      utmMedium: search.get("utm_medium"),
      utmCampaign: search.get("utm_campaign"),
      utmContent: search.get("utm_content"),
      utmTerm: search.get("utm_term"),
    }),
  });

  if (!response.ok) {
    const fallback = new URL("/", request.url);
    fallback.searchParams.set("link_error", slug);
    return NextResponse.redirect(fallback, { status: 302 });
  }

  const json = (await response.json()) as {
    success?: boolean;
    data?: { redirectUrl: string; sessionToken: string };
  };

  if (!json.success || !json.data?.redirectUrl) {
    return NextResponse.redirect(new URL("/", request.url), { status: 302 });
  }

  const destination = json.data.redirectUrl.startsWith("/")
    ? new URL(json.data.redirectUrl, request.url)
    : json.data.redirectUrl;

  const redirect = NextResponse.redirect(destination, { status: 302 });
  redirect.cookies.set(ATTRIBUTION_COOKIE_NAME, json.data.sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ATTRIBUTION_COOKIE_MAX_AGE,
  });

  return redirect;
}
