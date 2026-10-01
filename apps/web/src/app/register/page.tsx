import type { Metadata } from "next";
import Image from "next/image";

import { RegisterAction } from "@/components/campaign/register-actions";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { PageHero } from "@/components/stitch/page-hero";
import { GA_HERO_POSTER_PATH } from "@/config/stitch-assets";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";
import { hasExternalRegistration, resolveRegisterHref } from "@/lib/campaign/resolve-register-href";
import { formatEventDateRange } from "@/lib/format";

export const metadata: Metadata = {
  title: "Register | The General Assembly 2026",
  description: "Register to attend The General Assembly 2026.",
};

export default async function RegisterPage() {
  const config = await getCampaignConfig();
  const registerHref = resolveRegisterHref(config);
  const external = hasExternalRegistration(config);

  return (
    <CampaignPage activePath="home">
      <PageHero
        eyebrow="Registration"
        title="Register to attend"
        description={`The General Assembly 2026 · ${formatEventDateRange(config.startsAt, config.endsAt)}`}
      />

      <section className="gap-space-lg px-margin-mobile pb-space-xl md:px-margin mx-auto grid max-w-[1440px] lg:grid-cols-2 lg:items-start">
        <div className="space-y-space-md">
          <p className="font-body-xl text-body-xl text-on-surface">
            {external
              ? "Continue to the official registration page to secure your place. Your campaign link and attribution will be preserved where supported."
              : "Official registration will open here when the registration provider URL is configured for this event. You can still explore the hub, invite others, and watch for updates."}
          </p>

          {!external && (
            <div className="border-secondary/30 bg-secondary-container/30 p-space-md rounded-lg border">
              <p className="font-body-sm text-body-sm text-on-secondary-container">
                Operators: set <code className="font-mono-telemetry">registerUrl</code> on the event
                in the API, or add{" "}
                <code className="font-mono-telemetry">NEXT_PUBLIC_REGISTRATION_URL</code> in{" "}
                <code className="font-mono-telemetry">apps/web/.env.local</code> for the external
                registration link.
              </p>
            </div>
          )}

          <RegisterAction
            href={registerHref}
            external={external}
            disabled={!external}
            className="font-label-caps text-label-caps h-13 bg-secondary px-space-xl text-on-secondary hover:bg-secondary-fixed inline-flex items-center justify-center rounded-lg font-bold uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:opacity-50"
          >
            {external ? "Continue to registration →" : "Registration not yet available"}
          </RegisterAction>

          {!external && (
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Meanwhile, use{" "}
              <a href="/invite" className="text-secondary underline">
                Invite
              </a>{" "}
              to share the assembly, or{" "}
              <a href="/updates" className="text-secondary underline">
                Live updates
              </a>{" "}
              for announcements when registration opens.
            </p>
          )}
        </div>

        <div className="flex justify-center lg:justify-end">
          <Image
            src={GA_HERO_POSTER_PATH}
            alt="The General Assembly 2026 — More Than Conquerors, 18–22 November 2026"
            width={480}
            height={720}
            className="h-auto max-h-[min(80vh,640px)] w-auto rounded-xl shadow-lg"
            priority
          />
        </div>
      </section>
    </CampaignPage>
  );
}
