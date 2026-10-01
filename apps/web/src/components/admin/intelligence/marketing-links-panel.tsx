"use client";

import type {
  CampaignAssetRecord,
  CampaignChannelRecord,
  CampaignSourceRecord,
  MarketingCampaignRecord,
  MediaPartnerRecord,
  TrackingLinkRecord,
  TrackingLinkStats,
} from "@gah/types";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { adminBackend } from "@/lib/admin/client-api";

import { StatusBadge } from "../ops/status-badge";

interface MarketingLinksPanelProps {
  initialLinks: TrackingLinkRecord[];
  campaigns: MarketingCampaignRecord[];
  sources: CampaignSourceRecord[];
  channels: CampaignChannelRecord[];
  partners: MediaPartnerRecord[];
  assets: CampaignAssetRecord[];
  canEdit: boolean;
}

export function MarketingLinksPanel({
  initialLinks,
  campaigns,
  sources,
  channels,
  partners,
  assets,
  canEdit,
}: MarketingLinksPanelProps) {
  const router = useRouter();
  const [links, setLinks] = useState(initialLinks);
  const [statsById, setStatsById] = useState<Record<string, TrackingLinkStats>>({});
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [form, setForm] = useState({
    marketingCampaignId: campaigns[0]?.id ?? "",
    destinationUrl: "/",
    slug: "",
    sourceId: "",
    channelId: "",
    mediaPartnerId: "",
    campaignAssetId: "",
  });

  const label = (id: string | null, list: { id: string; name: string }[]) =>
    list.find((x) => x.id === id)?.name ?? "—";

  const createLink = async () => {
    if (!canEdit || !form.marketingCampaignId || !form.destinationUrl.trim()) return;
    setError(null);
    const result = await adminBackend<{ success: boolean; data?: TrackingLinkRecord }>(
      "marketing/links",
      {
        method: "POST",
        body: JSON.stringify({
          marketingCampaignId: form.marketingCampaignId,
          destinationUrl: form.destinationUrl,
          slug: form.slug.trim() || undefined,
          sourceId: form.sourceId || null,
          channelId: form.channelId || null,
          mediaPartnerId: form.mediaPartnerId || null,
          campaignAssetId: form.campaignAssetId || null,
        }),
      },
    );
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Could not create tracking link.");
      return;
    }
    setLinks((prev) => [result.json.data!, ...prev]);
    setForm((f) => ({ ...f, slug: "" }));
    router.refresh();
  };

  const toggleStatus = async (link: TrackingLinkRecord) => {
    if (!canEdit) return;
    const next = link.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    if (next === "INACTIVE" && !window.confirm(`Deactivate /go/${link.slug}?`)) return;
    const result = await adminBackend<{ success: boolean; data?: TrackingLinkRecord }>(
      `marketing/links/${link.id}/status`,
      { method: "PATCH", body: JSON.stringify({ status: next }) },
    );
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Could not update link status.");
      return;
    }
    setLinks((prev) => prev.map((l) => (l.id === link.id ? result.json.data! : l)));
  };

  const loadStats = async (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    if (!statsById[id]) {
      const result = await adminBackend<{ success: boolean; data?: TrackingLinkStats }>(
        `marketing/links/${id}/stats`,
      );
      if (result.ok && result.json.success && result.json.data) {
        setStatsById((prev) => ({ ...prev, [id]: result.json.data! }));
      }
    }
    setExpandedId(id);
  };

  return (
    <div className="space-y-4">
      {error && <p className="text-error text-sm">{error}</p>}

      {canEdit && campaigns.length > 0 && (
        <div className="border-outline-variant/40 grid gap-3 rounded-xl border p-4 md:grid-cols-2">
          <select
            className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
            value={form.marketingCampaignId}
            onChange={(e) => setForm((f) => ({ ...f, marketingCampaignId: e.target.value }))}
          >
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
            placeholder="Destination URL (/register or https://…)"
            value={form.destinationUrl}
            onChange={(e) => setForm((f) => ({ ...f, destinationUrl: e.target.value }))}
          />
          <input
            className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
            placeholder="Slug (optional, e.g. instagram-001)"
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
          />
          <select
            className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
            value={form.sourceId}
            onChange={(e) => setForm((f) => ({ ...f, sourceId: e.target.value }))}
          >
            <option value="">Source (optional)</option>
            {sources.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
            value={form.channelId}
            onChange={(e) => setForm((f) => ({ ...f, channelId: e.target.value }))}
          >
            <option value="">Channel (optional)</option>
            {channels.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
            value={form.mediaPartnerId}
            onChange={(e) => setForm((f) => ({ ...f, mediaPartnerId: e.target.value }))}
          >
            <option value="">Media partner (optional)</option>
            {partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="bg-primary text-on-primary rounded-lg px-4 py-2 text-sm font-medium md:col-span-2"
            onClick={() => void createLink()}
          >
            Create tracking link
          </button>
        </div>
      )}

      {canEdit && campaigns.length === 0 && (
        <p className="text-on-surface-variant text-sm">Create a campaign before adding links.</p>
      )}

      <ul className="border-outline-variant/40 divide-outline-variant/40 divide-y rounded-xl border">
        {links.map((link) => {
          const stats = statsById[link.id];
          const open = expandedId === link.id;
          return (
            <li key={link.id} className="space-y-2 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-sm font-medium">{link.publicPath}</p>
                  <p className="text-on-surface-variant text-xs">
                    → {link.destinationUrl} · {label(link.sourceId, sources)} /{" "}
                    {label(link.channelId, channels)}
                  </p>
                  <p className="text-on-surface-variant text-xs">
                    Visits: {link.visitCount}
                    {link.campaignAssetId
                      ? ` · Asset: ${label(link.campaignAssetId, assets)}`
                      : null}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge value={link.status} />
                  <button
                    type="button"
                    className="text-primary text-xs underline"
                    onClick={() => void loadStats(link.id)}
                  >
                    {open ? "Hide stats" : "Stats"}
                  </button>
                  {canEdit && (
                    <button
                      type="button"
                      className="text-on-surface-variant text-xs underline"
                      onClick={() => void toggleStatus(link)}
                    >
                      {link.status === "ACTIVE" ? "Deactivate" : "Activate"}
                    </button>
                  )}
                </div>
              </div>
              {open && stats && (
                <div className="bg-surface-container-low grid grid-cols-2 gap-2 rounded-lg p-3 text-xs md:grid-cols-3">
                  <Stat label="Visits" value={stats.visits} />
                  <Stat label="Unique visitors" value={stats.uniqueVisitors} />
                  <Stat label="Registration starts" value={stats.registrationStarts} />
                  <Stat label="Registrations" value={stats.registrations} />
                  <Stat label="Watch clicks" value={stats.watchClicks} />
                  <Stat label="Share actions" value={stats.shareActions} />
                </div>
              )}
            </li>
          );
        })}
        {links.length === 0 && (
          <li className="text-on-surface-variant p-4 text-sm">No tracking links yet.</li>
        )}
      </ul>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <p>
      <span className="text-on-surface-variant">{label}: </span>
      <span className="font-medium">{value}</span>
    </p>
  );
}
