import { MarketingCampaignsPanel } from "@/components/admin/intelligence/marketing-campaigns-panel";
import type {
  CampaignAssetRecord,
  CampaignChannelRecord,
  CampaignSourceRecord,
  MarketingCampaignRecord,
  MediaPartnerRecord,
} from "@gah/types";
import { adminCanAccess } from "@/lib/admin/rbac";
import { adminFetch, getAdminSession } from "@/lib/admin/server-api";

export default async function AdminCampaignsPage() {
  const user = await getAdminSession();
  const canEdit = adminCanAccess(user, "TECHNICAL_OPERATOR");

  const [campaignsRes, sourcesRes, channelsRes, partnersRes, assetsRes] = await Promise.all([
    adminFetch<{ success: boolean; data?: MarketingCampaignRecord[] }>(
      "/admin/marketing/campaigns",
    ),
    adminFetch<{ success: boolean; data?: CampaignSourceRecord[] }>("/admin/marketing/sources"),
    adminFetch<{ success: boolean; data?: CampaignChannelRecord[] }>("/admin/marketing/channels"),
    adminFetch<{ success: boolean; data?: MediaPartnerRecord[] }>("/admin/marketing/partners"),
    adminFetch<{ success: boolean; data?: CampaignAssetRecord[] }>("/admin/marketing/assets"),
  ]);

  const campaigns =
    campaignsRes.ok && campaignsRes.json.success && campaignsRes.json.data
      ? campaignsRes.json.data
      : [];
  const sources =
    sourcesRes.ok && sourcesRes.json.success && sourcesRes.json.data ? sourcesRes.json.data : [];
  const channels =
    channelsRes.ok && channelsRes.json.success && channelsRes.json.data
      ? channelsRes.json.data
      : [];
  const partners =
    partnersRes.ok && partnersRes.json.success && partnersRes.json.data
      ? partnersRes.json.data
      : [];
  const assets =
    assetsRes.ok && assetsRes.json.success && assetsRes.json.data ? assetsRes.json.data : [];

  return (
    <div className="space-y-4">
      <h1 className="font-display-md text-display-md font-bold">Campaigns</h1>
      <p className="text-on-surface-variant max-w-2xl">
        Marketing campaigns, configurable sources, channels, and media partners for attribution.
      </p>
      {!canEdit && (
        <p className="text-on-surface-variant text-sm">
          Read-only (Dashboard Viewer). Operators can create and manage taxonomy.
        </p>
      )}
      <MarketingCampaignsPanel
        initialCampaigns={campaigns}
        initialSources={sources}
        initialChannels={channels}
        initialPartners={partners}
        initialAssets={assets}
        canEdit={canEdit}
      />
    </div>
  );
}
