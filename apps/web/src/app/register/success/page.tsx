import type { Metadata } from "next";

import { RegistrationSuccessPanel } from "@/components/campaign/registration-success-panel";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";

export const metadata: Metadata = {
  title: "Registration Success | The General Assembly 2026",
  description: "You're registered for The General Assembly 2026 — next steps on the Hub.",
};

export default async function RegistrationSuccessPage() {
  const config = await getCampaignConfig();

  return (
    <CampaignPage activePath="home">
      <section className="px-margin-mobile pb-space-xl pt-space-md md:px-margin mx-auto max-w-3xl">
        <RegistrationSuccessPanel config={config} />
      </section>
    </CampaignPage>
  );
}
