import type { Metadata } from "next";
import Link from "next/link";

import { RegisterAction } from "@/components/campaign/register-actions";
import { MaterialIcon } from "@/components/stitch/icon";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { PageHero } from "@/components/stitch/page-hero";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";
import { hasExternalRegistration, resolveRegisterHref } from "@/lib/campaign/resolve-register-href";
import { formatEventDateRange, formatVenueLine } from "@/lib/format";

export const metadata: Metadata = {
  title: "Event Overview | The General Assembly 2026",
  description: "Event overview for The General Assembly 2026.",
};

export default async function EventPage() {
  const config = await getCampaignConfig();
  const registerHref = resolveRegisterHref(config);
  const registerExternal = hasExternalRegistration(config);
  const venueLine = config.venue ? formatVenueLine(config.venue) : null;

  return (
    <CampaignPage activePath="event">
      <PageHero
        eyebrow="Event overview"
        title={`${config.title} · ${config.tagline}`}
        description={config.why?.paragraphs[0]}
      />

      <section className="px-margin-mobile py-space-lg md:px-margin mx-auto max-w-[1440px]">
        <div className="gap-space-lg grid grid-cols-1 lg:grid-cols-2">
          <div className="bg-surface-container-low p-space-lg rounded-xl shadow-sm">
            <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
              When &amp; where
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-3 flex items-center gap-2">
              <MaterialIcon name="calendar_today" className="text-secondary text-lg" />
              {formatEventDateRange(config.startsAt, config.endsAt)}
            </p>
            <p className="font-body-md text-body-md text-on-surface-variant mt-2 flex items-center gap-2">
              <MaterialIcon name="location_on" className="text-secondary text-lg" />
              {venueLine ?? "Venue details will be published here."}
            </p>
          </div>

          <div className="bg-surface-container-low p-space-lg rounded-xl shadow-sm">
            <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
              Scripture &amp; theme
            </h2>
            <p className="font-body-xl text-body-xl text-on-surface mt-3">{config.tagline}</p>
            <p className="font-mono-telemetry text-mono-telemetry text-on-surface-variant mt-2">
              {config.scripture}
            </p>
            {config.featuredMinister && (
              <p className="font-body-md text-body-md text-on-surface-variant mt-4">
                <span className="text-on-surface font-semibold">
                  {config.featuredMinister.name}
                </span>
                {config.featuredMinister.role ? ` · ${config.featuredMinister.role}` : null}
              </p>
            )}
          </div>
        </div>

        {config.why && (
          <div className="mt-space-lg space-y-space-md">
            <h2 className="font-headline-md text-headline-md text-on-surface font-semibold">
              {config.why.title}
            </h2>
            {config.why.paragraphs.map((p) => (
              <p key={p.slice(0, 32)} className="font-body-md text-body-md text-on-surface-variant">
                {p}
              </p>
            ))}
          </div>
        )}

        <div className="mt-space-lg gap-space-md flex flex-wrap">
          <RegisterAction
            href={registerHref}
            external={registerExternal}
            className="font-label-caps text-label-caps bg-primary px-space-lg text-on-primary hover:bg-secondary hover:text-on-secondary inline-flex h-12 items-center rounded-lg uppercase tracking-wider"
          >
            Register to Attend
          </RegisterAction>
          <Link
            href="/programme"
            className="font-label-caps text-label-caps border-outline-variant px-space-lg text-on-surface inline-flex h-12 items-center rounded-lg border uppercase tracking-wider"
          >
            View programme
          </Link>
        </div>
      </section>
    </CampaignPage>
  );
}
