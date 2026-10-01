import type { Metadata } from "next";
import Link from "next/link";

import { WatchSection } from "@/components/campaign/watch-section";
import { MaterialIcon } from "@/components/stitch/icon";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { PageHero } from "@/components/stitch/page-hero";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";
import { getEventStateContext } from "@/lib/campaign/event-state";

export const metadata: Metadata = {
  title: "Watch | The General Assembly 2026",
  description: "Digital broadcast and live stream for The General Assembly 2026.",
};

export default async function WatchPage() {
  const config = await getCampaignConfig();
  const stateContext = getEventStateContext(config);

  return (
    <CampaignPage activePath="watch">
      <PageHero
        eyebrow="Broadcast"
        title="Watch The General Assembly"
        description={
          config.watch?.description ??
          "Digital participation and live stream details will be published here when available."
        }
      />
      <div className="px-margin-mobile md:px-margin mx-auto w-full max-w-[1440px] pb-12">
        <WatchSection
          stateContext={stateContext}
          headline={config.watch?.headline}
          description={config.watch?.description}
          streamUrl={config.streamUrl}
          watchUrl={config.watchUrl}
        />
        <Link
          href="/"
          className="font-label-caps text-label-caps text-secondary mt-8 inline-flex items-center gap-1 uppercase tracking-wider hover:underline"
        >
          <MaterialIcon name="arrow_back" className="text-base" />
          Back to Hub
        </Link>
      </div>
    </CampaignPage>
  );
}
