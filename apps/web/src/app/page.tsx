import type { Metadata } from "next";

import { AttributionShell } from "@/components/attribution";
import { AnalyticsBridge } from "@/components/campaign/analytics-bridge";
import { EventInfoStrip } from "@/components/campaign/event-info-strip";
import { FaqSection } from "@/components/campaign/faq-section";
import { FinalCtaSection } from "@/components/campaign/final-cta-section";
import { GAHero } from "@/components/campaign/ga-hero";
import { InviteSection } from "@/components/campaign/invite-section";
import { LiveStatusSection } from "@/components/campaign/live-status-section";
import { LiveUpdatesSection } from "@/components/campaign/live-updates-section";
import { LogisticsSection } from "@/components/campaign/logistics-section";
import { MinistersSection } from "@/components/campaign/ministers-section";
import { ProgrammePreviewSection } from "@/components/campaign/programme-preview-section";
import { WhySection } from "@/components/campaign/why-section";
import { StitchFooter, StitchMain, StitchMobileDock, StitchShell } from "@/components/stitch/shell";
import { getCampaignAttribution } from "@/lib/attribution";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";
import { getEventStateContext } from "@/lib/campaign/event-state";

export const metadata: Metadata = {
  title: "The General Assembly 2026 | More Than Conquerors",
  description:
    "Register, invite, watch and stay updated for Koinonia's The General Assembly 2026 — 18–22 November 2026.",
};

export default async function HomePage() {
  const config = await getCampaignConfig();
  const stateContext = getEventStateContext(config);
  const attribution = await getCampaignAttribution();

  return (
    <AttributionShell initialAttribution={attribution}>
      <AnalyticsBridge />
      <a href="#main-content" className="ga-skip-link">
        Skip to main content
      </a>

      <StitchShell config={config} stateContext={stateContext} activePath="home" />

      <StitchMain>
        <GAHero config={config} stateContext={stateContext} />
        <EventInfoStrip config={config} />
        <LiveStatusSection state={config.state} watchUrl={config.watchUrl} />
        {config.why && <WhySection title={config.why.title} paragraphs={config.why.paragraphs} />}
        <MinistersSection ministers={config.ministers} />
        <ProgrammePreviewSection programme={config.programme} />
        <LiveUpdatesSection updates={config.liveUpdates} />
        <InviteSection
          eventTitle={config.title}
          tagline={config.tagline}
          scripture={config.scripture}
        />
        <LogisticsSection items={config.logistics} />
        <FaqSection faqs={config.faqs} />
        <FinalCtaSection config={config} />
      </StitchMain>

      <StitchFooter />
      <StitchMobileDock config={config} stateContext={stateContext} />
    </AttributionShell>
  );
}
