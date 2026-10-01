"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { adminBackend } from "@/lib/admin/client-api";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";

import { StatusBadge } from "./status-badge";

export type GuestRow = {
  id: string;
  name: string;
  title: string | null;
  role: string | null;
  bio: string | null;
  imageUrl: string | null;
  isFeatured: boolean;
  visibility: string;
  sortOrder: number;
};

interface GuestsOpsPanelProps {
  initial: GuestRow[];
  canEdit: boolean;
}

export function GuestsOpsPanel({ initial, canEdit }: GuestsOpsPanelProps) {
  const router = useRouter();
  const slug = DEFAULT_EVENT_SLUG;
  const [rows, setRows] = useState(initial);
  const [form, setForm] = useState({
    name: "",
    title: "",
    bio: "",
    imageUrl: "",
    visibility: "DRAFT" as "DRAFT" | "PUBLISHED",
  });

  const createGuest = async () => {
    if (!canEdit || !form.name.trim()) return;
    const result = await adminBackend<{ success: boolean; data?: GuestRow }>(`guests/${slug}`, {
      method: "POST",
      body: JSON.stringify({
        name: form.name,
        title: form.title || null,
        bio: form.bio || null,
        imageUrl: form.imageUrl || null,
        visibility: form.visibility,
      }),
    });
    if (result.ok && result.json.success && result.json.data) {
      setRows((prev) => [...prev, result.json.data!]);
      setForm({ name: "", title: "", bio: "", imageUrl: "", visibility: "DRAFT" });
      router.refresh();
    }
  };

  const togglePublish = async (row: GuestRow) => {
    if (!canEdit) return;
    const next = row.visibility === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    if (next === "PUBLISHED" && !window.confirm(`Publish guest “${row.name}” on the Hub?`)) return;
    const result = await adminBackend<{ success: boolean; data?: GuestRow }>(
      `guests/${slug}/${row.id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ visibility: next }),
      },
    );
    if (result.ok && result.json.success && result.json.data) {
      setRows((prev) => prev.map((r) => (r.id === row.id ? result.json.data! : r)));
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {canEdit && (
        <section className="border-outline-variant/40 bg-surface-container-low space-y-3 rounded-2xl border p-6">
          <input
            placeholder="Guest name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="border-outline-variant/50 bg-surface h-11 w-full rounded-lg border px-3"
          />
          <input
            placeholder="Title / role label"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="border-outline-variant/50 bg-surface h-11 w-full rounded-lg border px-3"
          />
          <textarea
            placeholder="Bio"
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            className="border-outline-variant/50 bg-surface w-full rounded-lg border px-3 py-2"
            rows={3}
          />
          <input
            placeholder="Photo URL (no upload service configured)"
            value={form.imageUrl}
            onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
            className="border-outline-variant/50 bg-surface h-11 w-full rounded-lg border px-3"
          />
          <button
            type="button"
            onClick={() => void createGuest()}
            className="font-label-caps text-label-caps bg-secondary text-on-secondary h-11 rounded-lg px-4 uppercase tracking-wider"
          >
            Add guest
          </button>
        </section>
      )}

      <div className="border-outline-variant/40 overflow-hidden rounded-2xl border">
        <table className="w-full text-sm">
          <thead className="bg-surface-container-high text-on-surface-variant uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3 text-left">Guest</th>
              <th className="px-4 py-3 text-left">Visibility</th>
              {canEdit && <th className="px-4 py-3 text-left">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-outline-variant/30 border-t">
                <td className="px-4 py-3">
                  <p className="text-on-surface font-medium">{row.name}</p>
                  {row.title && <p className="text-on-surface-variant text-xs">{row.title}</p>}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge value={row.visibility} />
                </td>
                {canEdit && (
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      className="text-secondary text-xs font-semibold uppercase"
                      onClick={() => void togglePublish(row)}
                    >
                      {row.visibility === "PUBLISHED" ? "Unpublish" : "Publish"}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
