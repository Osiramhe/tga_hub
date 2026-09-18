import type { Metadata } from "next";

import { MaterialIcon } from "@/components/stitch/icon";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { campaignConfig2026 } from "@/config/campaign-2026";

export const metadata: Metadata = {
  title: "Programme | The General Assembly 2026",
  description: "Official event programme for The General Assembly 2026 — 18–22 November 2026.",
};

export default async function ProgrammePage() {
  const config = campaignConfig2026;
  const hasProgramme = config.programme.length > 0;

  return (
    <CampaignPage activePath="programme">
      <div className="px-gutter-sm lg:px-gutter-lg relative mx-auto w-full max-w-7xl pb-16">
        <div className="bg-primary/5 pointer-events-none absolute -top-16 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full blur-3xl" />

        <div className="flex flex-col justify-between gap-6 pb-8 pt-4 md:flex-row md:items-end">
          <div className="flex max-w-2xl flex-col">
            <div className="mb-3 flex items-center gap-2">
              <span className="bg-primary h-2 w-2 rounded-full" />
              <span className="font-label-caps text-label-caps text-primary uppercase tracking-widest">
                Koinonia Global Convocation
              </span>
              <span className="font-label-caps text-label-caps text-outline uppercase tracking-wider">
                • 5 Days of Apostolic Realignment
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              Official Event Programme
            </h1>
            <p className="font-headline-sm text-headline-sm text-primary-container mt-1 italic">
              &ldquo;{config.tagline}&rdquo; — {config.scripture}
            </p>
          </div>
        </div>

        {hasProgramme ? (
          <p className="font-body-md text-body-md text-on-surface-variant">
            Full programme sessions will render here when wired to the API.
          </p>
        ) : (
          <>
            <div className="bg-surface-container-low mb-8 rounded-xl p-8 text-center shadow-lg">
              <MaterialIcon name="event_note" className="text-outline mb-4 text-5xl" />
              <h2 className="font-headline-sm text-headline-sm text-on-surface mb-2">
                Programme coming soon
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mx-auto max-w-lg">
                The full five-day programme will be published here when sessions are confirmed by
                the operator.
              </p>
            </div>

            <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2">
              {[
                { label: "Day 01 • Opening", date: "Wed 18 Nov" },
                { label: "Day 02 • Plenary", date: "Thu 19 Nov" },
                { label: "Day 03 • Supernatural", date: "Fri 20 Nov" },
                { label: "Day 04 • Impartation", date: "Sat 21 Nov" },
                { label: "Day 05 • Celebration", date: "Sun 22 Nov" },
              ].map((day, index) => (
                <div
                  key={day.date}
                  className={`min-w-[130px] flex-1 rounded-lg p-3 text-left sm:min-w-[150px] ${
                    index === 0
                      ? "bg-primary text-on-primary shadow-[0_2px_12px_rgba(212,175,55,0.3)]"
                      : "bg-surface-container text-on-surface-variant"
                  }`}
                >
                  <span className="font-label-caps text-label-caps block uppercase opacity-80">
                    {day.label}
                  </span>
                  <span className="font-title-lg text-title-lg mt-0.5 block font-bold">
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
