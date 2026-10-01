import type { Metadata } from "next";

import { MaterialIcon } from "@/components/stitch/icon";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { PageHero } from "@/components/stitch/page-hero";
import { getCampaignConfig } from "@/lib/campaign/get-campaign-config";

export const metadata: Metadata = {
  title: "Programme | The General Assembly 2026",
  description: "Official event programme for The General Assembly 2026 — 18–22 November 2026.",
};

export default async function ProgrammePage() {
  const config = await getCampaignConfig();
  const hasProgramme = config.programme.length > 0;

  return (
    <CampaignPage activePath="programme">
      <PageHero
        eyebrow="Programme"
        title="Official event programme"
        description={`${config.tagline} · ${config.scripture}`}
      />
      <div className="px-margin-mobile md:px-margin mx-auto w-full max-w-[1440px] pb-16">
        {hasProgramme ? (
          <p className="font-body-md text-body-md text-on-surface-variant">
            Full programme sessions will render here when wired to the API.
          </p>
        ) : (
          <>
            <div className="bg-surface-container-low mb-8 rounded-xl p-8 text-center shadow-sm">
              <MaterialIcon name="event_note" className="text-outline mb-4 text-5xl" />
              <h2 className="font-headline-sm text-headline-sm text-on-surface mb-2">
                Programme coming soon
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mx-auto max-w-lg">
                The full programme will be published here when sessions are confirmed.
              </p>
            </div>

            <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2">
              {[
                { label: "Day 01", date: "Wed 18 Nov" },
                { label: "Day 02", date: "Thu 19 Nov" },
                { label: "Day 03", date: "Fri 20 Nov" },
                { label: "Day 04", date: "Sat 21 Nov" },
                { label: "Day 05", date: "Sun 22 Nov" },
              ].map((day, index) => (
                <div
                  key={day.date}
                  className={`min-w-[130px] flex-1 rounded-lg p-3 text-left sm:min-w-[150px] ${
                    index === 0
                      ? "bg-secondary text-on-secondary shadow-md"
                      : "bg-surface-container text-on-surface-variant"
                  }`}
                >
                  <span className="font-label-caps text-label-caps block uppercase opacity-80">
                    {day.label}
                  </span>
                  <span className="font-headline-sm text-headline-sm mt-0.5 block font-bold">
                    {day.date}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </CampaignPage>
  );
}
