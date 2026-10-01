import type { Metadata } from "next";
import Link from "next/link";

import { FaqSection } from "@/components/campaign/faq-section";
import { MaterialIcon } from "@/components/stitch/icon";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { PageHero } from "@/components/stitch/page-hero";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";

export const metadata: Metadata = {
  title: "FAQ | The General Assembly 2026",
  description: "Frequently asked questions about The General Assembly 2026.",
};

export default async function FaqPage() {
  const config = await getCampaignConfig();

  return (
    <CampaignPage activePath="home">
      <PageHero eyebrow="FAQ" title="Frequently asked questions" />
      <div className="px-margin-mobile md:px-margin mx-auto max-w-[1440px]">
        <Link
          href="/"
          className="font-label-caps text-label-caps text-secondary mb-6 inline-flex items-center gap-1 uppercase tracking-wider hover:underline"
        >
          <MaterialIcon name="arrow_back" className="text-base" />
          Back to Hub
        </Link>
      </div>
      <FaqSection faqs={config.faqs} />
    </CampaignPage>
  );
}
