import { NextResponse } from "next/server";

import { env } from "@/env";
import { getAdminToken } from "@/lib/admin/server-api";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const token = await getAdminToken();
  if (!token) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/admin/marketing/qr/${id}/png`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!response.ok) {
    return NextResponse.json(
      { success: false, error: "QR not found" },
      { status: response.status },
    );
  }

  const buffer = await response.arrayBuffer();
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
