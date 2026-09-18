import type { Metadata } from "next";
import Link from "next/link";

import { InviteSection } from "@/components/campaign/invite-section";
import { MaterialIcon } from "@/components/stitch/icon";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { campaignConfig2026 } from "@/config/campaign-2026";

export const metadata: Metadata = {
  title: "Invite | The General Assembly 2026",
  description: "Share The General Assembly 2026 with your network.",
};

export default async function InvitePage() {
  const config = campaignConfig2026;

  return (
    <CampaignPage activePath="home">
      <div className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl pb-4 pt-4">
        <Link
          href="/"
          className="font-label-md text-label-md text-primary mb-6 inline-flex items-center gap-1 hover:underline"
        >
          <MaterialIcon name="arrow_back" className="text-base" />
          Back to Hub
        </Link>
      </div>
      <InviteSection
        eventTitle={config.title}
        tagline={config.tagline}
        scripture={config.scripture}
      />
    </CampaignPage>
  );
}
