import type { Metadata } from "next";
import Link from "next/link";

import { MaterialIcon } from "@/components/stitch/icon";
import { CampaignPage } from "@/components/stitch/campaign-page";
import { campaignConfig2026 } from "@/config/campaign-2026";
import { formatEventDateRange } from "@/lib/format";

export const metadata: Metadata = {
  title: "Event Overview | The General Assembly 2026",
  description: "Convocation blueprint and official register for The General Assembly 2026.",
};

export default async function EventPage() {
  const config = campaignConfig2026;

  return (
    <CampaignPage activePath="event">
      <div className="relative w-full overflow-hidden">
        <div className="from-primary/10 via-primary-container/5 pointer-events-none absolute left-1/2 top-0 -z-10 h-[460px] w-[1000px] -translate-x-1/2 bg-gradient-to-b to-transparent blur-3xl" />

        <section className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl pb-16 pt-8">
          <div className="flex flex-col items-center text-center">
            <div className="bg-surface-container-high mb-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1 shadow-inner">
              <span className="bg-primary h-2 w-2 animate-ping rounded-full" />
              <span className="font-label-caps text-label-caps text-primary uppercase tracking-widest">
                SACRED ANNUAL GLOBAL CONVOCATION
              </span>
            </div>

            <div className="max-w-5xl space-y-3">
              <p className="font-label-caps text-label-caps text-outline uppercase tracking-[0.3em]">
                CONVOCATION BLUEPRINT &amp; OFFICIAL REGISTER
              </p>
              <h1 className="font-display-xl text-display-xl text-on-surface uppercase tracking-tight">
                MORE THAN{" "}
                <span className="from-primary via-primary-fixed to-primary-container bg-gradient-to-r bg-clip-text text-transparent">
                  CONQUERORS
                </span>
              </h1>
              <p className="font-headline-sm text-headline-sm text-primary mx-auto max-w-3xl font-light italic">
                &ldquo;Nay, in all these things we are more than conquerors through him that loved
                us.&rdquo;
                <span className="font-code-sm text-code-sm text-outline-variant ml-2 uppercase not-italic">
                  — {config.scripture}
                </span>
              </p>
            </div>

            <div className="bg-surface-container-low mb-10 mt-8 inline-flex flex-wrap items-center justify-center gap-3 rounded-xl px-6 py-3 shadow-xl sm:gap-6">
              <div className="text-on-surface flex items-center gap-2">
                <MaterialIcon name="calendar_today" className="text-primary text-xl" />
                <span className="font-label-md text-label-md uppercase tracking-wider">
                  {formatEventDateRange(config.startsAt, config.endsAt).toUpperCase()}
                </span>
              </div>
              <span className="text-outline-variant hidden font-mono sm:inline">•</span>
              <div className="text-on-surface flex items-center gap-2">
                <MaterialIcon name="timer" className="text-tertiary text-xl" />
                <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                  5 CONSECRATED DAYS
                </span>
              </div>
            </div>

            <div className="flex w-full max-w-xl flex-wrap items-center justify-center gap-4">
              <Link
                href="#register"
                className="from-primary via-primary-container to-primary-fixed-dim text-on-primary font-label-md text-label-md inline-flex min-w-[200px] flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r px-6 py-3.5 font-bold uppercase tracking-wider shadow-xl transition-all hover:brightness-110 active:scale-[0.98]"
              >
                <MaterialIcon name="how_to_reg" className="text-lg" />
                Register to Attend
              </Link>
              <Link
                href="/#invite"
                className="bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md inline-flex min-w-[160px] flex-1 items-center justify-center gap-2 rounded-lg px-5 py-3.5 uppercase tracking-wider shadow-md transition-all"
              >
                <MaterialIcon name="send_to_mobile" className="text-primary text-lg" />
                Invite Delegate
              </Link>
            </div>
          </div>
        </section>

        <section className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl py-12">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="bg-surface-container-low flex flex-col rounded-2xl p-8 shadow-xl sm:p-10 lg:col-span-7">
              <span className="font-label-caps text-label-caps text-on-surface-variant mb-4 uppercase tracking-widest">
                CONVOCATION MANDATE • APOSTOLIC DECREE
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface mb-6 leading-tight">
                The Divine Strategy for Global Re-alignment
              </h2>
              {config.why?.paragraphs.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 32)}
                  className="font-body-lg text-body-lg text-on-surface-variant mb-4 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}

              {config.featuredMinister && (
                <div className="bg-surface-container-lowest/40 mt-6 flex items-center gap-4 rounded-xl p-5 pt-6">
                  <div className="bg-surface-container-high flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
                    <MaterialIcon name="person" className="text-primary text-2xl" />
                  </div>
                  <div>
                    <span className="font-label-md text-label-md text-on-surface block font-semibold">
                      {config.featuredMinister.name}
                    </span>
                    <span className="font-label-caps text-label-caps text-outline uppercase tracking-wider">
                      {config.featuredMinister.role}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-surface-container relative flex flex-col overflow-hidden rounded-2xl p-8 shadow-2xl sm:p-10 lg:col-span-5">
              <div className="mb-6 flex items-center gap-2">
                <MaterialIcon name="menu_book" className="text-primary" />
                <span className="font-label-caps text-label-caps text-primary uppercase tracking-widest">
                  Scriptural Anchor
                </span>
              </div>
              <p className="font-headline-sm text-headline-sm text-on-surface mb-4 italic leading-relaxed">
                &ldquo;Nay, in all these things we are more than conquerors through him that loved
                us.&rdquo;
              </p>
              <span className="font-label-caps text-label-caps text-outline uppercase tracking-wider">
                {config.scripture}
              </span>
              <div className="border-surface-container-high mt-8 border-t pt-6">
                <span className="font-label-caps text-label-caps text-outline mb-2 block uppercase tracking-wider">
                  Physical Venue
                </span>
                <p className="font-title-lg text-title-lg text-on-surface">
                  [Venue to be Confirmed]
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                  Abuja, Nigeria &amp; designated global satellite viewing centers.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </CampaignPage>
  );
}
