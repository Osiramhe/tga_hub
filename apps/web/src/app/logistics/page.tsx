import type { Metadata } from "next";
import Link from "next/link";

import { LogisticsSection } from "@/components/campaign/logistics-section";
import { MaterialIcon } from "@/components/stitch/icon";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { campaignConfig2026 } from "@/config/campaign-2026";

export const metadata: Metadata = {
  title: "Logistics | The General Assembly 2026",
  description: "Travel, venue, and arrival planning for The General Assembly 2026.",
};

export default async function LogisticsPage() {
  const config = campaignConfig2026;

  return (
    <CampaignPage activePath="logistics">
      <div className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl pt-4">
        <div className="mb-3 flex items-center gap-2">
          <MaterialIcon name="map" className="text-primary" />
          <span className="font-label-caps text-label-caps text-primary uppercase tracking-widest">
            Convocation Readiness
          </span>
        </div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">
          Logistics &amp; Travel Planning
        </h1>
      </div>
      <LogisticsSection items={config.logistics} />
      <div className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl pb-12">
        <Link
          href="/"
          className="font-label-md text-label-md text-primary inline-flex items-center gap-1 hover:underline"
        >
          <MaterialIcon name="arrow_back" className="text-base" />
          Back to Hub
        </Link>
      </div>
    </CampaignPage>
  );
}
