import type { Metadata } from "next";
import Link from "next/link";

import { LogisticsSection } from "@/components/campaign/logistics-section";
import { MaterialIcon } from "@/components/stitch/icon";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { PageHero } from "@/components/stitch/page-hero";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";

export const metadata: Metadata = {
  title: "Logistics | The General Assembly 2026",
  description: "Travel, venue, and arrival planning for The General Assembly 2026.",
};

export default async function LogisticsPage() {
  const config = await getCampaignConfig();

  return (
    <CampaignPage activePath="logistics">
      <PageHero eyebrow="Logistics" title="Logistics & travel planning" />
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
