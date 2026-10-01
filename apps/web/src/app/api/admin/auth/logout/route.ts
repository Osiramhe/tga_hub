import { NextResponse } from "next/server";

import { ADMIN_TOKEN_COOKIE } from "@/lib/admin/constants";
import { adminFetch } from "@/lib/admin/server-api";

export async function POST() {
  await adminFetch("/admin/auth/logout", { method: "POST" }).catch(() => null);

  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_TOKEN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
