import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/admin/server-api";

export async function GET() {
  const user = await getAdminSession();
  if (!user) {
    return NextResponse.json({ success: false }, { status: 401 });
  }
  return NextResponse.json({ success: true, data: user });
}
