"use client";

import type { AdminRegistrationListItem } from "@gah/types";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { adminBackend } from "@/lib/admin/client-api";

interface RegistrationsAdminPanelProps {
  initialItems: AdminRegistrationListItem[];
  total: number;
  page: number;
  pageSize: number;
  canExport: boolean;
}

export function RegistrationsAdminPanel({
  initialItems,
  total,
  page,
  pageSize,
  canExport,
}: RegistrationsAdminPanelProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [items] = useState(initialItems);
  const [q, setQ] = useState(params.get("q") ?? "");
  const [registrationId, setRegistrationId] = useState(params.get("registrationId") ?? "");
  const [phone, setPhone] = useState(params.get("phone") ?? "");
  const [email, setEmail] = useState(params.get("email") ?? "");

  const applySearch = () => {
    const next = new URLSearchParams(params.toString());
    next.set("page", "1");
    if (q.trim()) next.set("q", q.trim());
    else next.delete("q");
    if (registrationId.trim()) next.set("registrationId", registrationId.trim());
    else next.delete("registrationId");
    if (phone.trim()) next.set("phone", phone.trim());
    else next.delete("phone");
    if (email.trim()) next.set("email", email.trim());
    else next.delete("email");
    router.push(`/admin/intelligence/registrations?${next.toString()}`);
  };

  const exportHref = `/api/admin/registrations/export?${params.toString()}`;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="grid gap-2 md:grid-cols-4">
        <input
          className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
          placeholder="Name search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <input
          className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
          placeholder="Registration ID"
          value={registrationId}
          onChange={(e) => setRegistrationId(e.target.value)}
        />
        <input
          className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
          placeholder="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <input
          className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button
          type="button"
          className="bg-primary text-on-primary rounded-lg px-4 py-2 text-sm md:col-span-2"
          onClick={applySearch}
        >
          Search
        </button>
        {canExport && (
          <a
            href={exportHref}
            className="border-outline-variant/60 flex items-center justify-center rounded-lg border px-4 py-2 text-sm md:col-span-2"
          >
            Export CSV (filtered)
          </a>
        )}
      </div>

      <p className="text-on-surface-variant text-sm">
        {total} registration(s) · page {page} of {totalPages}
      </p>

      <div className="overflow-x-auto rounded-xl border">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-surface-container-low text-on-surface-variant">
            <tr>
              <th className="px-3 py-2">ID</th>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Phone</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Location</th>
              <th className="px-3 py-2">Registered</th>
              <th className="px-3 py-2">Campaign</th>
              <th className="px-3 py-2">Source / Channel</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.id} className="border-outline-variant/30 border-t">
                <td className="px-3 py-2 font-mono text-xs">{row.id.slice(0, 10)}…</td>
                <td className="px-3 py-2">{row.fullName}</td>
                <td className="px-3 py-2">{row.phone}</td>
                <td className="px-3 py-2">{row.email ?? "—"}</td>
                <td className="px-3 py-2">
                  {[row.city, row.state].filter(Boolean).join(", ") || "—"}
                </td>
                <td className="px-3 py-2">{new Date(row.registeredAt).toLocaleString()}</td>
                <td className="px-3 py-2">{row.campaignLabel ?? "—"}</td>
                <td className="px-3 py-2">
                  {row.sourceLabel ?? "—"} / {row.channelLabel ?? "—"}
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={8} className="text-on-surface-variant px-3 py-6 text-center">
                  No registrations match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex gap-2">
        {page > 1 && (
          <Link
            className="text-primary text-sm underline"
            href={`/admin/intelligence/registrations?${new URLSearchParams({
              ...Object.fromEntries(params.entries()),
              page: String(page - 1),
            }).toString()}`}
          >
            Previous
          </Link>
        )}
        {page < totalPages && (
          <Link
            className="text-primary text-sm underline"
            href={`/admin/intelligence/registrations?${new URLSearchParams({
              ...Object.fromEntries(params.entries()),
              page: String(page + 1),
            }).toString()}`}
          >
            Next
          </Link>
        )}
      </div>
    </div>
  );
}
