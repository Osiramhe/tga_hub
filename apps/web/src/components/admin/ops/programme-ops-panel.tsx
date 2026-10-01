"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { adminBackend } from "@/lib/admin/client-api";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";

import { StatusBadge } from "./status-badge";

export type ProgrammeRow = {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string | null;
  speaker: string | null;
  status: string;
  visibility: string;
  sortOrder: number;
};

const LIFECYCLE = ["UPCOMING", "LIVE", "COMPLETED", "CANCELLED"] as const;
const VISIBILITY = ["DRAFT", "PUBLISHED"] as const;

interface ProgrammeOpsPanelProps {
  initial: ProgrammeRow[];
  canEdit: boolean;
}

export function ProgrammeOpsPanel({ initial, canEdit }: ProgrammeOpsPanelProps) {
  const router = useRouter();
  const slug = DEFAULT_EVENT_SLUG;
  const [rows, setRows] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    startTime: "",
    endTime: "",
    speaker: "",
    status: "UPCOMING" as (typeof LIFECYCLE)[number],
    visibility: "DRAFT" as (typeof VISIBILITY)[number],
  });

  const createItem = async () => {
    if (!canEdit || !form.title.trim() || !form.startTime) return;
    const result = await adminBackend<{ success: boolean; data?: ProgrammeRow }>(
      `programme/${slug}`,
      {
        method: "POST",
        body: JSON.stringify({
          title: form.title,
          startTime: new Date(form.startTime).toISOString(),
          endTime: form.endTime ? new Date(form.endTime).toISOString() : null,
          speaker: form.speaker || null,
          status: form.status,
          visibility: form.visibility,
        }),
      },
    );
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Could not create programme item.");
      return;
    }
    setRows((prev) => [...prev, result.json.data!].sort((a, b) => a.sortOrder - b.sortOrder));
    setForm({
      title: "",
      startTime: "",
      endTime: "",
      speaker: "",
      status: "UPCOMING",
      visibility: "DRAFT",
    });
    router.refresh();
  };

  const togglePublish = async (row: ProgrammeRow) => {
    if (!canEdit) return;
    const next = row.visibility === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    if (next === "PUBLISHED" && !window.confirm(`Publish “${row.title}” on the public Hub?`))
      return;
    const result = await adminBackend<{ success: boolean; data?: ProgrammeRow }>(
      `programme/${slug}/${row.id}`,
      { method: "PATCH", body: JSON.stringify({ visibility: next }) },
    );
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Update failed.");
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? result.json.data! : r)));
    router.refresh();
  };

  const archiveItem = async (row: ProgrammeRow) => {
    if (!canEdit || !window.confirm(`Archive “${row.title}”?`)) return;
    await adminBackend(`programme/${slug}/${row.id}`, { method: "DELETE" });
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {error && <p className="text-secondary text-sm">{error}</p>}

      {canEdit && (
        <section className="border-outline-variant/40 bg-surface-container-low grid gap-3 rounded-2xl border p-6 md:grid-cols-2">
          <input
            placeholder="Session title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="border-outline-variant/50 bg-surface h-11 rounded-lg border px-3 md:col-span-2"
          />
          <label className="text-on-surface-variant text-sm">
            Start
            <input
              type="datetime-local"
              value={form.startTime}
              onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
              className="border-outline-variant/50 bg-surface mt-1 h-11 w-full rounded-lg border px-3"
            />
          </label>
          <label className="text-on-surface-variant text-sm">
            End (optional)
            <input
              type="datetime-local"
              value={form.endTime}
              onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
              className="border-outline-variant/50 bg-surface mt-1 h-11 w-full rounded-lg border px-3"
            />
          </label>
          <input
            placeholder="Speaker"
            value={form.speaker}
            onChange={(e) => setForm((f) => ({ ...f, speaker: e.target.value }))}
            className="border-outline-variant/50 bg-surface h-11 rounded-lg border px-3"
          />
          <div className="flex gap-2">
            <select
              value={form.status}
              onChange={(e) =>
                setForm((f) => ({ ...f, status: e.target.value as (typeof LIFECYCLE)[number] }))
              }
              className="border-outline-variant/50 bg-surface h-11 flex-1 rounded-lg border px-3"
            >
              {LIFECYCLE.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={form.visibility}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  visibility: e.target.value as (typeof VISIBILITY)[number],
                }))
              }
              className="border-outline-variant/50 bg-surface h-11 flex-1 rounded-lg border px-3"
            >
              {VISIBILITY.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => void createItem()}
            className="font-label-caps text-label-caps bg-secondary text-on-secondary h-11 rounded-lg uppercase tracking-wider md:col-span-2"
          >
            Add programme item
          </button>
        </section>
      )}

      <div className="border-outline-variant/40 overflow-hidden rounded-2xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container-high text-on-surface-variant uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">When</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Lifecycle</th>
              <th className="px-4 py-3">Visibility</th>
              {canEdit && <th className="px-4 py-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-outline-variant/30 border-t">
                <td className="text-on-surface-variant whitespace-nowrap px-4 py-3">
                  {new Date(row.startTime).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })}
                </td>
                <td className="text-on-surface px-4 py-3">
                  {row.title}
                  {row.speaker && (
                    <span className="text-on-surface-variant block text-xs">{row.speaker}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge value={row.status} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge value={row.visibility} />
                </td>
                {canEdit && (
                  <td className="space-x-2 px-4 py-3">
                    <button
                      type="button"
                      className="text-secondary text-xs font-semibold uppercase"
                      onClick={() => void togglePublish(row)}
                    >
                      {row.visibility === "PUBLISHED" ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      className="text-on-surface-variant text-xs uppercase"
                      onClick={() => void archiveItem(row)}
                    >
                      Archive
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
