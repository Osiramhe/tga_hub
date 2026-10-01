import { cookies } from "next/headers";

import { env } from "@/env";

import { ADMIN_TOKEN_COOKIE } from "./constants";
import type { AdminSessionUser } from "./rbac";

export type { AdminSessionUser };

export async function getAdminToken(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(ADMIN_TOKEN_COOKIE)?.value ?? null;
}

export async function adminFetch<T>(
  path: string,
  init?: RequestInit & { skipAuth?: boolean },
): Promise<{ ok: boolean; status: number; json: T }> {
  const token = init?.skipAuth ? null : await getAdminToken();
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const json = (await response.json()) as T;
  return { ok: response.ok, status: response.status, json };
}

export async function getAdminSession(): Promise<AdminSessionUser | null> {
  const result = await adminFetch<{ success: boolean; data?: AdminSessionUser }>("/admin/auth/me");
  if (!result.ok || !result.json.success || !result.json.data) {
    return null;
  }
  return result.json.data;
}
