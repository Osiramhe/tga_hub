import type { Metadata } from "next";

import { MaterialIcon } from "@/components/stitch/icon";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { ViralInviteModule } from "@/components/invite/viral-invite-module";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";

export const metadata: Metadata = {
  title: "Invite | The General Assembly 2026",
  description: "Generate your personal invite link and share The General Assembly 2026.",
};

export default async function InvitePage() {
  const config = await getCampaignConfig();

  return (
    <CampaignPage activePath="home">
      <div className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl pb-8 pt-4">
        <div className="mb-6 flex items-center gap-2">
          <MaterialIcon name="diversity_3" className="text-primary" />
          <span className="font-label-caps text-label-caps text-primary uppercase tracking-widest">
            Sacred Invitation
          </span>
        </div>
      </div>

      <div className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl pb-16">
        <ViralInviteModule
          campaign={config.slug}
          eventTitle={config.title}
          tagline={config.tagline}
          scripture={config.scripture}
        />
      </div>
    </CampaignPage>
  );
}
