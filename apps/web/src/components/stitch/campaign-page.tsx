import type { ReactNode } from "react";

import { AnalyticsBridge } from "@/components/campaign/analytics-bridge";
import { HubRealtimeBridge } from "@/components/hub/hub-realtime-bridge";
import { AttributionShell } from "@/components/attribution";
import { getCampaignAttribution } from "@/lib/attribution";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";
import { getEventStateContext } from "@/lib/campaign/event-state";

import { StitchFooter, StitchMain, StitchMobileDock, StitchShell, type NavPath } from "./shell";

interface CampaignPageProps {
  children: ReactNode;
  activePath: NavPath;
}

export async function CampaignPage({ children, activePath }: CampaignPageProps) {
  const config = await getCampaignConfig();
  const stateContext = getEventStateContext(config);
  const attribution = await getCampaignAttribution();

  return (
    <AttributionShell initialAttribution={attribution}>
      <AnalyticsBridge />
      <HubRealtimeBridge eventSlug={config.slug} />
      <a href="#main-content" className="ga-skip-link">
        Skip to main content
      </a>
      <StitchShell config={config} stateContext={stateContext} activePath={activePath} />
      <StitchMain>{children}</StitchMain>
      <StitchFooter />
      <StitchMobileDock config={config} stateContext={stateContext} />
    </AttributionShell>
  );
}
