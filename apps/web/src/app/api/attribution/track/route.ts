import type { TrackAttributionEventInput } from "@gah/types";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import { trackAttributionEvent } from "@/lib/attribution/api-client";
import { ATTRIBUTION_COOKIE_NAME } from "@/lib/attribution/constants";

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(ATTRIBUTION_COOKIE_NAME)?.value;

  if (!sessionToken) {
    return NextResponse.json({ success: false, error: "No attribution session" }, { status: 401 });
  }

  const body = (await request.json()) as TrackAttributionEventInput;

  await trackAttributionEvent(sessionToken, {
    ...body,
    pagePath: body.pagePath ?? request.nextUrl.pathname,
  });

  return NextResponse.json({ success: true });
}
