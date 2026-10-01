import { MarketingQrPanel } from "@/components/admin/intelligence/marketing-qr-panel";
import type { QrCodeRecord, TrackingLinkRecord } from "@gah/types";
import { adminCanAccess } from "@/lib/admin/rbac";
import { adminFetch, getAdminSession } from "@/lib/admin/server-api";

export default async function AdminQrCodesPage() {
  const user = await getAdminSession();
  const canEdit = adminCanAccess(user, "TECHNICAL_OPERATOR");

  const [qrRes, linksRes] = await Promise.all([
    adminFetch<{ success: boolean; data?: QrCodeRecord[] }>("/admin/marketing/qr"),
    adminFetch<{ success: boolean; data?: TrackingLinkRecord[] }>("/admin/marketing/links"),
  ]);

  const qr = qrRes.ok && qrRes.json.success && qrRes.json.data ? qrRes.json.data : [];
  const links =
    linksRes.ok && linksRes.json.success && linksRes.json.data ? linksRes.json.data : [];

  return (
    <div className="space-y-4">
      <h1 className="font-display-md text-display-md font-bold">QR codes</h1>
      <p className="text-on-surface-variant max-w-2xl">
        QR codes encode the same trackable <span className="font-mono">/go/</span> URL so scans flow
        through attribution before reaching the destination.
      </p>
      {!canEdit && (
        <p className="text-on-surface-variant text-sm">
          Read-only (Dashboard Viewer). Operators can create and deactivate QR codes.
        </p>
      )}
      <MarketingQrPanel initialQr={qr} links={links} canEdit={canEdit} />
    </div>
  );
}
