import { Divider, Page } from "@gah/ui";
import type { Metadata } from "next";

import { AttributionShell } from "@/components/attribution";
import { CinematicHero } from "@/components/home/cinematic-hero";
import { CountdownSection } from "@/components/home/countdown-section";
import { FaqSection } from "@/components/home/faq-section";
import { GuestsSection } from "@/components/home/guests-section";
import { LogisticsSection } from "@/components/home/logistics-section";
import { ProgrammeSection } from "@/components/home/programme-section";
import { ShareSection } from "@/components/home/share-section";
import { SiteChrome } from "@/components/home/site-chrome";
import { getHomepageEvent } from "@/lib/api";
import { getCampaignAttribution } from "@/lib/attribution";
import { formatEventDateRange } from "@/lib/format";

import "./home.css";

export async function generateMetadata(): Promise<Metadata> {
  const event = await getHomepageEvent();

  return {
    title: `${event.title} | General Assembly Hub`,
    description:
      event.subtitle ?? `${event.theme} — ${formatEventDateRange(event.startsAt, event.endsAt)}`,
    openGraph: {
      title: event.title,
      description: event.subtitle ?? undefined,
      type: "website",
    },
  };
}

export default async function HomePage() {
  const [event, attribution] = await Promise.all([getHomepageEvent(), getCampaignAttribution()]);
  const registerUrl = event.registerUrl ?? "#register";

  return (
    <AttributionShell initialAttribution={attribution}>
      <Page hasBottomCTA>
        <a href="#main-content" className="gah-skip-link">
          Skip to main content
        </a>

        <SiteChrome eventTitle={event.title} registerUrl={registerUrl} />

        <main id="main-content">
          <CinematicHero event={event} />
          <CountdownSection targetDate={event.startsAt} eventTitle={event.title} />
          <ProgrammeSection items={event.programme} />
          <Divider gold />
          <GuestsSection guests={event.guests} />
          <LogisticsSection venue={event.venue} />
          <ShareSection eventTitle={event.title} />
          <FaqSection faqs={event.faqs} />
        </main>

        <footer
          style={{
            padding: "var(--gah-space-4) var(--gah-space-2)",
            textAlign: "center",
            borderTop: "1px solid var(--gah-color-border-subtle)",
          }}
        >
          <p className="gah-text-caption gah-text-muted">
            © {new Date().getFullYear()} General Assembly Hub. All rights reserved.
          </p>
        </footer>
      </Page>
    </AttributionShell>
  );
}
