import { LogisticsOpsPanel, type LogisticsData } from "@/components/admin/ops/logistics-ops-panel";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";
import { adminCanAccess } from "@/lib/admin/rbac";
import { adminFetch, getAdminSession } from "@/lib/admin/server-api";

export default async function AdminLogisticsPage() {
  const user = await getAdminSession();
  const canEdit = adminCanAccess(user, "TECHNICAL_OPERATOR");
  const result = await adminFetch<{ success: boolean; data?: LogisticsData }>(
    `/admin/logistics/${DEFAULT_EVENT_SLUG}`,
  );
  const data =
    result.ok && result.json.success && result.json.data
      ? result.json.data
      : {
          venueName: "",
          venueAddress: "",
          venueCity: "",
          venueCountry: "",
          directionsUrl: null,
          parkingInformation: null,
          entranceInformation: null,
          transportInformation: null,
          arrivalInformation: null,
          additionalInformation: null,
          faqs: [],
        };

  return (
    <div className="space-y-4">
      <h1 className="font-display-md text-display-md font-bold">Logistics</h1>
      <p className="text-on-surface-variant max-w-2xl">
        Venue, arrival, parking, and FAQ content for the public logistics pages.
      </p>
      <LogisticsOpsPanel initial={data} canEdit={canEdit} />
    </div>
  );
}
