"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { adminBackend } from "@/lib/admin/client-api";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";

import { StatusBadge } from "./status-badge";

export type LiveUpdateRow = {
  id: string;
  title: string;
  message: string;
  type: string;
  status: string;
  priority: number;
  publishedAt: string | null;
};

const TYPES = [
  "ANNOUNCEMENT",
  "PROGRAMME",
  "SPEAKER",
  "LOCATION",
  "LOGISTICS",
  "REMINDER",
  "URGENT",
] as const;

interface LiveUpdatesOpsPanelProps {
  initial: LiveUpdateRow[];
  canEdit: boolean;
}

export function LiveUpdatesOpsPanel({ initial, canEdit }: LiveUpdatesOpsPanelProps) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("ANNOUNCEMENT");
  const [pendingPublish, setPendingPublish] = useState<LiveUpdateRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const slug = DEFAULT_EVENT_SLUG;

  const saveDraft = async () => {
    if (!canEdit) return;
    setBusy(true);
    setError(null);
    const result = await adminBackend<{ success: boolean; data?: LiveUpdateRow }>(
      `live-updates/${slug}`,
      {
        method: "POST",
        body: JSON.stringify({ title, message, type }),
      },
    );
    setBusy(false);
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Could not save draft.");
      return;
    }
    setRows((prev) => [result.json.data!, ...prev]);
    setTitle("");
    setMessage("");
    router.refresh();
  };

  const confirmPublish = async () => {
    if (!pendingPublish || !canEdit) return;
    setBusy(true);
    const result = await adminBackend<{ success: boolean; data?: LiveUpdateRow }>(
      `live-updates/${slug}/${pendingPublish.id}/publish`,
      { method: "POST" },
    );
    setBusy(false);
    setPendingPublish(null);
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Publish failed.");
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === result.json.data!.id ? result.json.data! : r)));
    router.refresh();
  };

  const urgentConfirmCopy = useMemo(() => {
    if (!pendingPublish) return "";
    if (pendingPublish.type !== "URGENT") {
      return "Publish this update to the General Assembly Hub?";
    }
    return "Publish this URGENT update to the General Assembly Hub? Confirm the wording is correct before continuing.";
  }, [pendingPublish]);

  return (
    <div className="space-y-8">
      {error && (
        <p className="font-body-sm text-body-sm text-secondary" role="alert">
          {error}
        </p>
      )}

      {canEdit && (
        <section className="border-outline-variant/40 bg-surface-container-low space-y-4 rounded-2xl border p-6">
          <h2 className="font-body-md text-body-md text-on-surface font-semibold">New draft</h2>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="border-outline-variant/50 bg-surface h-11 w-full rounded-lg border px-3"
          />
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Message"
            rows={4}
            className="border-outline-variant/50 bg-surface w-full rounded-lg border px-3 py-2"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as (typeof TYPES)[number])}
            className="border-outline-variant/50 bg-surface h-11 rounded-lg border px-3"
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={busy || !title.trim() || !message.trim()}
            onClick={() => void saveDraft()}
            className="font-label-caps text-label-caps bg-surface-container-high h-11 rounded-lg px-4 uppercase tracking-wider disabled:opacity-50"
          >
            Save draft
          </button>
        </section>
      )}

      <section className="border-outline-variant/40 overflow-hidden rounded-2xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container-high font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-on-surface-variant px-4 py-8">
                  No live updates yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-outline-variant/30 border-t align-top">
                  <td className="text-on-surface px-4 py-3">
                    <p className="font-semibold">{row.title}</p>
                    <p className="text-on-surface-variant mt-1 max-w-xl">{row.message}</p>
                  </td>
                  <td className="px-4 py-3">{row.type}</td>
                  <td className="px-4 py-3">
                    <StatusBadge value={row.status} />
                  </td>
                  <td className="px-4 py-3">
                    {canEdit && row.status === "DRAFT" && (
                      <button
                        type="button"
                        className="font-label-caps text-label-caps bg-secondary text-on-secondary rounded-lg px-3 py-1.5 uppercase tracking-wider"
                        onClick={() => setPendingPublish(row)}
                      >
                        Publish
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {pendingPublish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface max-w-lg rounded-2xl p-6 shadow-lg">
            <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
              Confirm publish
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mt-2">
              {urgentConfirmCopy}
            </p>
            <dl className="mt-4 space-y-2 text-sm">
              <div>
                <dt className="text-on-surface-variant">Title</dt>
                <dd className="text-on-surface font-medium">{pendingPublish.title}</dd>
              </div>
              <div>
                <dt className="text-on-surface-variant">Type</dt>
                <dd>{pendingPublish.type}</dd>
              </div>
              <div>
                <dt className="text-on-surface-variant">Message</dt>
                <dd className="text-on-surface">{pendingPublish.message}</dd>
              </div>
            </dl>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                className="font-label-caps text-label-caps border-outline-variant/50 rounded-lg border px-4 py-2 uppercase tracking-wider"
                onClick={() => setPendingPublish(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                className="font-label-caps text-label-caps bg-secondary text-on-secondary rounded-lg px-4 py-2 uppercase tracking-wider"
                onClick={() => void confirmPublish()}
              >
                Publish now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
