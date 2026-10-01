"use client";

import type {
  CampaignAssetRecord,
  CampaignChannelRecord,
  CampaignSourceRecord,
  MarketingCampaignRecord,
  MediaPartnerRecord,
} from "@gah/types";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { adminBackend } from "@/lib/admin/client-api";

import { StatusBadge } from "../ops/status-badge";

interface MarketingCampaignsPanelProps {
  initialCampaigns: MarketingCampaignRecord[];
  initialSources: CampaignSourceRecord[];
  initialChannels: CampaignChannelRecord[];
  initialPartners: MediaPartnerRecord[];
  initialAssets: CampaignAssetRecord[];
  canEdit: boolean;
}

export function MarketingCampaignsPanel({
  initialCampaigns,
  initialSources,
  initialChannels,
  initialPartners,
  initialAssets,
  canEdit,
}: MarketingCampaignsPanelProps) {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [sources, setSources] = useState(initialSources);
  const [channels, setChannels] = useState(initialChannels);
  const [partners, setPartners] = useState(initialPartners);
  const [assets, setAssets] = useState(initialAssets);
  const [error, setError] = useState<string | null>(null);

  const [campaignForm, setCampaignForm] = useState({ name: "", description: "", status: "DRAFT" });
  const [sourceForm, setSourceForm] = useState({ name: "" });
  const [channelForm, setChannelForm] = useState({ name: "" });
  const [partnerForm, setPartnerForm] = useState({ name: "", contactEmail: "" });
  const [assetForm, setAssetForm] = useState({
    marketingCampaignId: initialCampaigns[0]?.id ?? "",
    name: "",
    assetType: "SOCIAL_POST",
    destinationUrl: "",
  });

  const createCampaign = async () => {
    if (!canEdit || !campaignForm.name.trim()) return;
    setError(null);
    const result = await adminBackend<{ success: boolean; data?: MarketingCampaignRecord }>(
      "marketing/campaigns",
      {
        method: "POST",
        body: JSON.stringify({
          name: campaignForm.name,
          description: campaignForm.description || null,
          status: campaignForm.status,
        }),
      },
    );
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Could not create campaign.");
      return;
    }
    setCampaigns((prev) => [result.json.data!, ...prev]);
    setCampaignForm({ name: "", description: "", status: "DRAFT" });
    router.refresh();
  };

  const createSource = async () => {
    if (!canEdit || !sourceForm.name.trim()) return;
    const result = await adminBackend<{ success: boolean; data?: CampaignSourceRecord }>(
      "marketing/sources",
      { method: "POST", body: JSON.stringify({ name: sourceForm.name }) },
    );
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Could not create source.");
      return;
    }
    setSources((prev) => [...prev, result.json.data!]);
    setSourceForm({ name: "" });
  };

  const createChannel = async () => {
    if (!canEdit || !channelForm.name.trim()) return;
    const result = await adminBackend<{ success: boolean; data?: CampaignChannelRecord }>(
      "marketing/channels",
      { method: "POST", body: JSON.stringify({ name: channelForm.name }) },
    );
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Could not create channel.");
      return;
    }
    setChannels((prev) => [...prev, result.json.data!]);
    setChannelForm({ name: "" });
  };

  const createAsset = async () => {
    if (!canEdit || !assetForm.marketingCampaignId || !assetForm.name.trim()) return;
    const result = await adminBackend<{ success: boolean; data?: CampaignAssetRecord }>(
      "marketing/assets",
      {
        method: "POST",
        body: JSON.stringify({
          marketingCampaignId: assetForm.marketingCampaignId,
          name: assetForm.name,
          assetType: assetForm.assetType,
          destinationUrl: assetForm.destinationUrl || null,
          status: "ACTIVE",
        }),
      },
    );
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Could not create asset.");
      return;
    }
    setAssets((prev) => [result.json.data!, ...prev]);
    setAssetForm((f) => ({ ...f, name: "", destinationUrl: "" }));
  };

  const createPartner = async () => {
    if (!canEdit || !partnerForm.name.trim()) return;
    const result = await adminBackend<{ success: boolean; data?: MediaPartnerRecord }>(
      "marketing/partners",
      {
        method: "POST",
        body: JSON.stringify({
          name: partnerForm.name,
          contactEmail: partnerForm.contactEmail || null,
        }),
      },
    );
    if (!result.ok || !result.json.success || !result.json.data) {
      setError("Could not create media partner.");
      return;
    }
    setPartners((prev) => [...prev, result.json.data!]);
    setPartnerForm({ name: "", contactEmail: "" });
  };

  return (
    <div className="space-y-8">
      {error && <p className="text-error text-sm">{error}</p>}

      <section className="border-outline-variant/40 space-y-4 rounded-xl border p-4">
        <h2 className="font-display-sm text-display-sm font-semibold">Campaigns</h2>
        {canEdit && (
          <div className="grid gap-3 md:grid-cols-3">
            <input
              className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
              placeholder="Campaign name"
              value={campaignForm.name}
              onChange={(e) => setCampaignForm((f) => ({ ...f, name: e.target.value }))}
            />
            <input
              className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm md:col-span-2"
              placeholder="Description (optional)"
              value={campaignForm.description}
              onChange={(e) => setCampaignForm((f) => ({ ...f, description: e.target.value }))}
            />
            <select
              className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
              value={campaignForm.status}
              onChange={(e) => setCampaignForm((f) => ({ ...f, status: e.target.value }))}
            >
              {["DRAFT", "ACTIVE", "PAUSED", "COMPLETED"].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="bg-primary text-on-primary rounded-lg px-4 py-2 text-sm font-medium md:col-span-2"
              onClick={() => void createCampaign()}
            >
              Create campaign
            </button>
          </div>
        )}
        <ul className="divide-outline-variant/40 divide-y">
          {campaigns.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-on-surface-variant text-xs">{c.slug}</p>
              </div>
              <StatusBadge value={c.status} />
            </li>
          ))}
          {campaigns.length === 0 && (
            <li className="text-on-surface-variant py-4 text-sm">No campaigns yet.</li>
          )}
        </ul>
      </section>

      <section className="border-outline-variant/40 space-y-3 rounded-xl border p-4">
        <h2 className="font-display-sm text-display-sm font-semibold">Campaign assets</h2>
        {canEdit && campaigns.length > 0 && (
          <div className="grid gap-2 md:grid-cols-2">
            <select
              className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
              value={assetForm.marketingCampaignId}
              onChange={(e) => setAssetForm((f) => ({ ...f, marketingCampaignId: e.target.value }))}
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
              placeholder="Asset name"
              value={assetForm.name}
              onChange={(e) => setAssetForm((f) => ({ ...f, name: e.target.value }))}
            />
            <input
              className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
              placeholder="Type (e.g. FLYER, SOCIAL_POST)"
              value={assetForm.assetType}
              onChange={(e) => setAssetForm((f) => ({ ...f, assetType: e.target.value }))}
            />
            <input
              className="border-outline-variant/60 bg-surface-container-low rounded-lg border px-3 py-2 text-sm"
              placeholder="Destination URL (optional)"
              value={assetForm.destinationUrl}
              onChange={(e) => setAssetForm((f) => ({ ...f, destinationUrl: e.target.value }))}
            />
            <button
              type="button"
              className="border-outline-variant/60 rounded-lg border px-3 py-2 text-sm md:col-span-2"
              onClick={() => void createAsset()}
            >
              Create asset
            </button>
          </div>
        )}
        <ul className="text-on-surface-variant max-h-40 overflow-y-auto text-sm">
          {assets.map((a) => (
            <li key={a.id} className="border-outline-variant/30 border-b py-1.5 last:border-0">
              {a.name} · {a.assetType}
            </li>
          ))}
          {assets.length === 0 && <li className="py-2">No assets yet.</li>}
        </ul>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <TaxonomySection
          title="Sources"
          canEdit={canEdit}
          form={sourceForm.name}
          onFormChange={(v) => setSourceForm({ name: v })}
          onCreate={() => void createSource()}
          items={sources.map((s) => s.name)}
        />
        <TaxonomySection
          title="Channels"
          canEdit={canEdit}
          form={channelForm.name}
          onFormChange={(v) => setChannelForm({ name: v })}
          onCreate={() => void createChannel()}
          items={channels.map((c) => c.name)}
        />
        <TaxonomySection
          title="Media partners"
          canEdit={canEdit}
          form={partnerForm.name}
          onFormChange={(v) => setPartnerForm((p) => ({ ...p, name: v }))}
          onCreate={() => void createPartner()}
          items={partners.map((p) => p.name)}
          extra={
            canEdit ? (
              <input
                className="border-outline-variant/60 bg-surface-container-low w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="Contact email (optional)"
                value={partnerForm.contactEmail}
                onChange={(e) => setPartnerForm((p) => ({ ...p, contactEmail: e.target.value }))}
              />
            ) : null
          }
        />
      </div>
    </div>
  );
}

function TaxonomySection({
  title,
  canEdit,
  form,
  onFormChange,
  onCreate,
  items,
  extra,
}: {
  title: string;
  canEdit: boolean;
  form: string;
  onFormChange: (v: string) => void;
  onCreate: () => void;
  items: string[];
  extra?: React.ReactNode;
}) {
  return (
    <section className="border-outline-variant/40 space-y-3 rounded-xl border p-4">
      <h2 className="font-display-sm text-display-sm font-semibold">{title}</h2>
      {canEdit && (
        <div className="space-y-2">
          <input
            className="border-outline-variant/60 bg-surface-container-low w-full rounded-lg border px-3 py-2 text-sm"
            placeholder={`New ${title.toLowerCase()} name`}
            value={form}
            onChange={(e) => onFormChange(e.target.value)}
          />
          {extra}
          <button
            type="button"
            className="border-outline-variant/60 w-full rounded-lg border px-3 py-2 text-sm"
            onClick={onCreate}
          >
            Add
          </button>
        </div>
      )}
      <ul className="text-on-surface-variant max-h-48 overflow-y-auto text-sm">
        {items.map((name) => (
          <li key={name} className="border-outline-variant/30 border-b py-1.5 last:border-0">
            {name}
          </li>
        ))}
        {items.length === 0 && <li className="py-2">None configured.</li>}
      </ul>
    </section>
  );
}
