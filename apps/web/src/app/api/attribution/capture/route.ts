import type { CaptureAttributionInput } from "@gah/types";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import { captureAttributionSession } from "@/lib/attribution/api-client";
import { ATTRIBUTION_COOKIE_MAX_AGE, ATTRIBUTION_COOKIE_NAME } from "@/lib/attribution/constants";

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const existingToken = cookieStore.get(ATTRIBUTION_COOKIE_NAME)?.value;

  const body = (await request.json()) as CaptureAttributionInput & { sessionToken?: string };

  const session = await captureAttributionSession({
    ...body,
    sessionToken: existingToken ?? body.sessionToken,
    userAgent: request.headers.get("user-agent") ?? undefined,
    landingPath: body.landingPath ?? request.nextUrl.pathname,
  });

  const response = NextResponse.json({ success: true, data: session });

  response.cookies.set(ATTRIBUTION_COOKIE_NAME, session.sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ATTRIBUTION_COOKIE_MAX_AGE,
  });

  return response;
}
