import { NextResponse } from "next/server";

import { adminFetch } from "@/lib/admin/server-api";

export async function PUT(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const body = await request.text();

  const result = await adminFetch(`/admin/event/${slug}`, {
    method: "PUT",
    body,
  });

  return NextResponse.json(result.json, { status: result.status });
}
