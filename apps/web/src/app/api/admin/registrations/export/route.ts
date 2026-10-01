import { NextResponse } from "next/server";

import { env } from "@/env";
import { getAdminToken } from "@/lib/admin/server-api";

export async function GET(request: Request) {
  const token = await getAdminToken();
  if (!token) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const query = url.searchParams.toString();
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/admin/registrations/export?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    return NextResponse.json(
      { success: false, error: text || "Export failed" },
      {
        status: response.status,
      },
    );
  }

  const csv = await response.text();
  const rowCount = response.headers.get("X-Export-Row-Count") ?? "0";
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="registrations-export.csv"`,
      "X-Export-Row-Count": rowCount,
    },
  });
}
