"use client";

import type { AdminDatePreset } from "@gah/types";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { adminBackend } from "@/lib/admin/client-api";

const PRESETS: { id: AdminDatePreset; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "last_7_days", label: "Last 7 days" },
  { id: "last_30_days", label: "Last 30 days" },
  { id: "campaign_period", label: "Campaign period" },
];

type Option = { value: string; label: string };

export function AnalyticsFilterBar() {
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();

  const [campaigns, setCampaigns] = useState<Option[]>([]);
  const [sources, setSources] = useState<Option[]>([]);
  const [channels, setChannels] = useState<Option[]>([]);
  const [partners, setPartners] = useState<Option[]>([]);
  const [assets, setAssets] = useState<Option[]>([]);

  const draft = useMemo(
    () => ({
      preset: (params.get("preset") as AdminDatePreset | null) ?? "last_7_days",
      from: params.get("from") ?? "",
      to: params.get("to") ?? "",
      campaign: params.get("campaign") ?? "",
      source: params.get("source") ?? "",
      channel: params.get("channel") ?? "",
      mediaPartner: params.get("mediaPartner") ?? "",
      asset: params.get("asset") ?? "",
    }),
    [params],
  );

  const [form, setForm] = useState(draft);

  useEffect(() => {
    setForm(draft);
  }, [draft]);

  useEffect(() => {
    void (async () => {
      const [c, s, ch, p, a] = await Promise.all([
        adminBackend<{ success: boolean; data?: { slug: string; name: string }[] }>(
          "marketing/campaigns",
        ),
        adminBackend<{ success: boolean; data?: { code: string; name: string }[] }>(
          "marketing/sources",
        ),
        adminBackend<{ success: boolean; data?: { code: string; name: string }[] }>(
          "marketing/channels",
        ),
        adminBackend<{ success: boolean; data?: { id: string; name: string }[] }>(
          "marketing/partners",
        ),
        adminBackend<{ success: boolean; data?: { id: string; name: string }[] }>(
          "marketing/assets",
        ),
      ]);
      if (c.ok && c.json.success && c.json.data) {
        setCampaigns(c.json.data.map((x) => ({ value: x.slug, label: x.name })));
      }
      if (s.ok && s.json.success && s.json.data) {
        setSources(s.json.data.map((x) => ({ value: x.code, label: x.name })));
      }
      if (ch.ok && ch.json.success && ch.json.data) {
        setChannels(ch.json.data.map((x) => ({ value: x.code, label: x.name })));
      }
      if (p.ok && p.json.success && p.json.data) {
        setPartners(p.json.data.map((x) => ({ value: x.id, label: x.name })));
      }
      if (a.ok && a.json.success && a.json.data) {
        setAssets(a.json.data.map((x) => ({ value: x.id, label: x.name })));
      }
    })();
  }, []);

  const apply = () => {
    const next = new URLSearchParams();
    next.set("preset", form.preset);
    if (form.from) next.set("from", form.from);
    if (form.to) next.set("to", form.to);
    if (form.campaign) next.set("campaign", form.campaign);
    if (form.source) next.set("source", form.source);
    if (form.channel) next.set("channel", form.channel);
    if (form.mediaPartner) next.set("mediaPartner", form.mediaPartner);
    if (form.asset) next.set("asset", form.asset);
    router.push(`${pathname}?${next.toString()}`);
  };

  const reset = () => {
    router.push(`${pathname}?preset=last_7_days`);
  };

  const activeChips = [
    form.campaign && { label: `Campaign: ${form.campaign}` },
    form.source && { label: `Source: ${form.source}` },
    form.channel && { label: `Channel: ${form.channel}` },
    form.mediaPartner && { label: "Media partner filter" },
    form.asset && { label: "Asset filter" },
    form.from && form.to && { label: `Custom: ${form.from} → ${form.to}` },
  ].filter(Boolean) as { label: string }[];

  return (
    <div className="border-outline-variant/40 space-y-3 rounded-xl border p-4">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => {
          const next = new URLSearchParams(params.toString());
          next.set("preset", preset.id);
          const selected = form.preset === preset.id;
          return (
            <Link
              key={preset.id}
              href={`${pathname}?${next.toString()}`}
              className={`font-label-caps text-label-caps rounded-full px-3 py-1.5 uppercase tracking-wider ${
                selected
                  ? "bg-secondary text-on-secondary"
                  : "border-outline-variant/50 text-on-surface border"
              }`}
            >
              {preset.label}
            </Link>
          );
        })}
      </div>

      <div className="grid gap-2 md:grid-cols-3 lg:grid-cols-4">
        <select
          className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
          value={form.campaign}
          onChange={(e) => setForm((f) => ({ ...f, campaign: e.target.value }))}
        >
          <option value="">All campaigns</option>
          {campaigns.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
          value={form.source}
          onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
        >
          <option value="">All sources</option>
          {sources.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
          value={form.channel}
          onChange={(e) => setForm((f) => ({ ...f, channel: e.target.value }))}
        >
          <option value="">All channels</option>
          {channels.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
          value={form.mediaPartner}
          onChange={(e) => setForm((f) => ({ ...f, mediaPartner: e.target.value }))}
        >
          <option value="">All media partners</option>
          {partners.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm md:col-span-2"
          value={form.asset}
          onChange={(e) => setForm((f) => ({ ...f, asset: e.target.value }))}
        >
          <option value="">All assets</option>
          {assets.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <input
          type="date"
          className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
          value={form.from}
          onChange={(e) => setForm((f) => ({ ...f, from: e.target.value, preset: "custom" }))}
        />
        <input
          type="date"
          className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
          value={form.to}
          onChange={(e) => setForm((f) => ({ ...f, to: e.target.value, preset: "custom" }))}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="bg-primary text-on-primary rounded-lg px-4 py-2 text-sm font-medium"
          onClick={apply}
        >
          Apply
        </button>
        <button
          type="button"
          className="border-outline-variant/60 rounded-lg border px-4 py-2 text-sm"
          onClick={reset}
        >
          Reset
        </button>
        {activeChips.map((chip) => (
          <span
            key={chip.label}
            className="bg-secondary-container/30 text-on-surface-variant rounded-full px-2 py-0.5 text-xs"
          >
            {chip.label}
          </span>
        ))}
      </div>
    </div>
  );
}
