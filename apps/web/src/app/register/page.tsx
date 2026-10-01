import type { Metadata } from "next";
import { BrandImage } from "@/components/brand/brand-image";

import { RegistrationFlowPanel } from "@/components/campaign/registration-flow-panel";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { PageHero } from "@/components/stitch/page-hero";
import { GA_HERO_POSTER_PATH } from "@/config/stitch-assets";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";
import { formatEventDateRange } from "@/lib/format";

export const metadata: Metadata = {
  title: "Register | The General Assembly 2026",
  description:
    "Registration information for The General Assembly 2026 — continue to the official registration system with campaign attribution preserved.",
};

export default async function RegisterPage() {
  const config = await getCampaignConfig();

  return (
    <CampaignPage activePath="home">
      <div className="relative min-h-[480px] overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 -z-10 min-h-[480px]"
          aria-hidden="true"
        >
          <BrandImage
            src={GA_HERO_POSTER_PATH}
            alt=""
            fill
            className="object-cover object-center opacity-[0.12]"
            sizes="100vw"
          />
          <div className="from-surface via-surface/95 to-surface absolute inset-0 bg-gradient-to-b" />
        </div>

        <PageHero
          eyebrow="Registration"
          title="Register to attend"
          description={`${config.title} · ${formatEventDateRange(config.startsAt, config.endsAt)} · Hub hand-off to the official registration system.`}
        />

        <section className="px-margin-mobile pb-space-xl md:px-margin mx-auto max-w-[1440px]">
          <RegistrationFlowPanel config={config} />
        </section>
      </div>
    </CampaignPage>
  );
}
