import type { Metadata } from "next";

import { OfficialRegistrationComplete } from "@/components/campaign/official-registration-complete";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { PageHero } from "@/components/stitch/page-hero";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";
import { resolveRegistrationSuccessPath } from "@/lib/campaign/resolve-register-href";

export const metadata: Metadata = {
  title: "Official Registration | The General Assembly 2026",
  description: "Complete your General Assembly registration.",
  robots: { index: false, follow: false },
};

export default async function OfficialRegistrationPage() {
  const config = await getCampaignConfig();
  const successPath = resolveRegistrationSuccessPath(config);

  return (
    <CampaignPage activePath="home">
      <PageHero
        eyebrow="Official registration"
        title="Complete your registration"
        description="This step represents the approved General Assembly registration process. When your production provider URL is configured, this hand-off opens that system instead."
      />
      <section className="px-margin-mobile pb-space-xl md:px-margin mx-auto max-w-2xl">
        <OfficialRegistrationComplete successPath={successPath} eventTitle={config.title} />
      </section>
    </CampaignPage>
  );
}
