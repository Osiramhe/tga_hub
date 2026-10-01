"use client";

import type { QrCodeRecord, TrackingLinkRecord } from "@gah/types";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { adminBackend } from "@/lib/admin/client-api";

import { StatusBadge } from "../ops/status-badge";

interface MarketingQrPanelProps {
  initialQr: QrCodeRecord[];
  links: TrackingLinkRecord[];
  canEdit: boolean;
}

export function MarketingQrPanel({ initialQr, links, canEdit }: MarketingQrPanelProps) {
  const router = useRouter();
  const [rows, setRows] = useState(initialQr);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", trackingLinkId: links[0]?.id ?? "" });

  const createQr = async () => {
    if (!canEdit || !form.name.trim() || !form.trackingLinkId) return;
    setError(null);
    const result = await adminBackend<{ success: boolean; data?: QrCodeRecord }>("marketing/qr", {
      method: "POST",
      body: JSON.stringify({ name: form.name, trackingLinkId: form.trackingLinkId }),
    });
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Could not create QR code.");
      return;
    }
    setRows((prev) => [result.json.data!, ...prev]);
    setForm({ name: "", trackingLinkId: form.trackingLinkId });
    router.refresh();
  };

  const deactivate = async (row: QrCodeRecord) => {
    if (!canEdit || !window.confirm(`Deactivate QR “${row.name}”?`)) return;
    const result = await adminBackend<{ success: boolean; data?: QrCodeRecord }>(
      `marketing/qr/${row.id}/deactivate`,
      { method: "PATCH" },
    );
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Could not deactivate QR.");
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? result.json.data! : r)));
  };

  const linkLabel = (linkId: string) => {
    const link = links.find((l) => l.id === linkId);
    return link ? link.publicPath : linkId;
  };

  return (
    <div className="space-y-4">
      {error && <p className="text-error text-sm">{error}</p>}

      {canEdit && links.length > 0 && (
        <div className="border-outline-variant/40 flex flex-col gap-3 rounded-xl border p-4 md:flex-row">
          <input
            className="border-outline-variant/60 bg-surface-container-low flex-1 rounded-lg border px-3 py-2 text-sm"
            placeholder="QR label (e.g. Main entrance poster)"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <select
            className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm md:w-64"
            value={form.trackingLinkId}
            onChange={(e) => setForm((f) => ({ ...f, trackingLinkId: e.target.value }))}
          >
            {links.map((l) => (
              <option key={l.id} value={l.id}>
                {l.publicPath}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="bg-primary text-on-primary rounded-lg px-4 py-2 text-sm font-medium"
            onClick={() => void createQr()}
          >
            Create QR
          </button>
        </div>
      )}

      {canEdit && links.length === 0 && (
        <p className="text-on-surface-variant text-sm">
          Create a tracking link before adding QR codes.
        </p>
      )}

      <ul className="border-outline-variant/40 divide-outline-variant/40 divide-y rounded-xl border">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center gap-4 p-4">
            {row.status === "ACTIVE" ? (
              <Image
                src={`/api/admin/marketing/qr/${row.id}/png`}
                alt={row.name}
                width={96}
                height={96}
                unoptimized
                className="border-outline-variant/40 rounded border bg-white"
              />
            ) : (
              <div className="bg-surface-container-high flex h-24 w-24 items-center justify-center rounded text-xs">
                Inactive
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-medium">{row.name}</p>
              <p className="text-on-surface-variant truncate text-xs">{row.publicGoUrl}</p>
              <p className="text-on-surface-variant text-xs">
                Link: {linkLabel(row.trackingLinkId)} · Scans: {row.scanCount}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <StatusBadge value={row.status} />
              {row.status === "ACTIVE" && (
                <a
                  className="text-primary text-xs underline"
                  href={`/api/admin/marketing/qr/${row.id}/png`}
                  download={`${row.name.replace(/\s+/g, "-").toLowerCase()}.png`}
                >
                  Download PNG
                </a>
              )}
              {canEdit && row.status === "ACTIVE" && (
                <button
                  type="button"
                  className="text-on-surface-variant text-xs underline"
                  onClick={() => void deactivate(row)}
                >
                  Deactivate
                </button>
              )}
            </div>
          </li>
        ))}
        {rows.length === 0 && (
          <li className="text-on-surface-variant p-4 text-sm">No QR codes yet.</li>
        )}
      </ul>
    </div>
  );
}
