import { NextResponse } from "next/server";

import { adminFetch } from "@/lib/admin/server-api";

type RouteContext = { params: Promise<{ path: string[] }> };

async function forward(request: Request, context: RouteContext, method: string) {
  const { path } = await context.params;
  const suffix = path.join("/");
  const url = new URL(request.url);
  const query = url.search;

  const body = method === "GET" || method === "DELETE" ? undefined : await request.text();

  const result = await adminFetch(`/admin/${suffix}${query}`, {
    method,
    body,
  });

  return NextResponse.json(result.json, { status: result.status });
}

export async function GET(request: Request, context: RouteContext) {
  return forward(request, context, "GET");
}

export async function POST(request: Request, context: RouteContext) {
  return forward(request, context, "POST");
}

export async function PATCH(request: Request, context: RouteContext) {
  return forward(request, context, "PATCH");
}

export async function PUT(request: Request, context: RouteContext) {
  return forward(request, context, "PUT");
}

export async function DELETE(request: Request, context: RouteContext) {
  return forward(request, context, "DELETE");
}
