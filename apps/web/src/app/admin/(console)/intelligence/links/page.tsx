import { MarketingLinksPanel } from "@/components/admin/intelligence/marketing-links-panel";
import type {
  CampaignAssetRecord,
  CampaignChannelRecord,
  CampaignSourceRecord,
  MarketingCampaignRecord,
  MediaPartnerRecord,
  TrackingLinkRecord,
} from "@gah/types";
import { adminCanAccess } from "@/lib/admin/rbac";
import { adminFetch, getAdminSession } from "@/lib/admin/server-api";

export default async function AdminTrackingLinksPage() {
  const user = await getAdminSession();
  const canEdit = adminCanAccess(user, "TECHNICAL_OPERATOR");

  const [linksRes, campaignsRes, sourcesRes, channelsRes, partnersRes, assetsRes] =
    await Promise.all([
      adminFetch<{ success: boolean; data?: TrackingLinkRecord[] }>("/admin/marketing/links"),
      adminFetch<{ success: boolean; data?: MarketingCampaignRecord[] }>(
        "/admin/marketing/campaigns",
      ),
      adminFetch<{ success: boolean; data?: CampaignSourceRecord[] }>("/admin/marketing/sources"),
      adminFetch<{ success: boolean; data?: CampaignChannelRecord[] }>("/admin/marketing/channels"),
      adminFetch<{ success: boolean; data?: MediaPartnerRecord[] }>("/admin/marketing/partners"),
      adminFetch<{ success: boolean; data?: CampaignAssetRecord[] }>("/admin/marketing/assets"),
    ]);

  const pick = <T,>(res: { ok: boolean; json: { success?: boolean; data?: T } }): T =>
    res.ok && res.json.success && res.json.data ? res.json.data : ([] as unknown as T);

  return (
    <div className="space-y-4">
      <h1 className="font-display-md text-display-md font-bold">Tracking links</h1>
      <p className="text-on-surface-variant max-w-2xl">
        Short URLs under <span className="font-mono">/go/&#123;slug&#125;</span> record visits,
        establish first-touch attribution, and redirect to approved destinations.
      </p>
      {!canEdit && (
        <p className="text-on-surface-variant text-sm">
          Read-only (Dashboard Viewer). Operators can create and deactivate links.
        </p>
      )}
      <MarketingLinksPanel
        initialLinks={pick(linksRes)}
        campaigns={pick(campaignsRes)}
        sources={pick(sourcesRes)}
        channels={pick(channelsRes)}
        partners={pick(partnersRes)}
        assets={pick(assetsRes)}
        canEdit={canEdit}
      />
    </div>
  );
}
