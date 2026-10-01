import { NextResponse } from "next/server";

import { ADMIN_TOKEN_COOKIE } from "@/lib/admin/constants";
import { env } from "@/env";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });

    const json = (await response.json()) as {
      success?: boolean;
      data?: { accessToken: string };
      message?: string;
    };

    if (!response.ok || !json.success || !json.data?.accessToken) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password" },
        { status: response.status === 429 ? 429 : 401 },
      );
    }

    const res = NextResponse.json({ success: true });
    res.cookies.set(ADMIN_TOKEN_COOKIE, json.data.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ success: false, error: "Login failed" }, { status: 500 });
  }
}
