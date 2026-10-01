import { NextResponse } from "next/server";

import { env } from "@/env";

const API = env.NEXT_PUBLIC_API_URL;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      inviteId: string;
      pagePath?: string;
      metadata?: Record<string, unknown>;
    };

    const response = await fetch(`${API}/invites/open`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        inviteId: body.inviteId,
        pagePath: body.pagePath ?? request.headers.get("referer") ?? undefined,
        metadata: body.metadata,
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ success: false }, { status: response.status });
    }

    const json = await response.json();
    return NextResponse.json(json);
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
