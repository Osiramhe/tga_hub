import type { CreateInviteInput } from "@gah/types";
import { NextResponse } from "next/server";

import { createInvite } from "@/lib/invite/api-client.server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateInviteInput;
    const data = await createInvite(body);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create invite";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
