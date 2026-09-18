import type { Metadata } from "next";
import Link from "next/link";

import { WatchSection } from "@/components/campaign/watch-section";
import { MaterialIcon } from "@/components/stitch/icon";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { campaignConfig2026 } from "@/config/campaign-2026";
import { getEventStateContext } from "@/lib/campaign/event-state";

export const metadata: Metadata = {
  title: "Watch | The General Assembly 2026",
  description: "Digital broadcast and live stream for The General Assembly 2026.",
};

export default async function WatchPage() {
  const config = campaignConfig2026;
  const stateContext = getEventStateContext(config);

  return (
    <CampaignPage activePath="watch">
      <div className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl pb-8 pt-4">
        <div className="mb-3 flex items-center gap-2">
          <MaterialIcon name="live_tv" className="text-primary" />
          <span className="font-label-caps text-label-caps text-primary uppercase tracking-widest">
            Broadcast Portal
          </span>
        </div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">
          Watch The General Assembly
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-2xl">
          Digital participation and live stream details will be published here when available.
        </p>
      </div>
      <WatchSection
        stateContext={stateContext}
        headline={config.watch?.headline}
        description={config.watch?.description}
        streamUrl={config.streamUrl}
        watchUrl={config.watchUrl}
      />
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
