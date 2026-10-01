import type { Metadata } from "next";
import Link from "next/link";

import { LiveUpdatesSection } from "@/components/campaign/live-updates-section";
import { MaterialIcon } from "@/components/stitch/icon";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { PageHero } from "@/components/stitch/page-hero";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";

export const metadata: Metadata = {
  title: "Live Updates | The General Assembly 2026",
  description: "Real-time updates for The General Assembly 2026.",
};

export default async function UpdatesPage() {
  const config = await getCampaignConfig();

  return (
    <CampaignPage activePath="live-updates">
      <PageHero eyebrow="Live updates" title="Real-time convocation updates" />
      <div className="px-margin-mobile md:px-margin mx-auto max-w-[1440px]">
        <Link
          href="/"
          className="font-label-caps text-label-caps text-secondary mb-6 inline-flex items-center gap-1 uppercase tracking-wider hover:underline"
        >
          <MaterialIcon name="arrow_back" className="text-base" />
          Back to Hub
        </Link>
      </div>
      <LiveUpdatesSection updates={config.liveUpdates} />
    </CampaignPage>
  );
}
