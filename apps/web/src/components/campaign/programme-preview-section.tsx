import type { ProgrammeDay } from "@gah/types";
import Link from "next/link";

import { MaterialIcon } from "@/components/stitch/icon";

interface ProgrammePreviewSectionProps {
  programme: ProgrammeDay[];
}

const PREVIEW_SESSIONS = [
  {
    dayLabel: "WED",
    dayNum: "18",
    badge: "Opening Session",
    time: "6:00 PM GMT+1",
    title: "The Grand Opening Convocation & Welcome Address",
    body: "Apostle Joshua Selman opens the assembly with the prophetic charge: “More Than Conquerors.”",
    venue: "Main Plenary Hall",
  },
  {
    dayLabel: "THU-SAT",
    dayNum: "19-21",
    badge: "Morning & Evening",
    time: "9:00 AM & 5:30 PM GMT+1 Daily",
    title: "Morning Apostolic Symposiums & Evening Miracle Encounters",
    body: "Intensive doctrinal teaching, breakout ministry streams, prophetic declarations, and healings.",
    venue: "Dual Tracks",
  },
  {
    dayLabel: "SUN",
    dayNum: "22",
    badge: "Grand Climax",
    time: "5:00 PM GMT+1",
    title: "The Grand Victory Convocation & Apostolic Commissioning",
    body: "A solemn service of impartation, anointing, and commissioning ambassadors into territorial victory.",
    venue: "Worldwide Telecast",
    badgeAccent: "text-secondary",
  },
] as const;

export function ProgrammePreviewSection({ programme }: ProgrammePreviewSectionProps) {
  const hasProgramme = programme.length > 0;

  return (
    <section
      id="programme"
      className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl py-16 lg:py-24"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="font-label-caps text-label-caps text-primary uppercase tracking-[0.25em]">
            Order of Service
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mt-2">
            Programme Architecture Preview
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            {hasProgramme
              ? "Five days calibrated for strategic divine encounter and doctrine."
              : "The full programme will be published when sessions are confirmed."}
          </p>
        </div>
        <Link
          href="/programme"
          className="bg-surface-container-high hover:bg-surface-container-highest text-primary font-label-md text-label-md flex items-center gap-2 self-start rounded-lg px-6 py-3 font-semibold uppercase tracking-wider shadow-sm transition-all md:self-auto"
        >
          View Full 5-Day Programme
          <MaterialIcon name="arrow_forward" className="text-base" />
        </Link>
      </div>

      {hasProgramme ? (
        <p className="font-body-sm text-body-sm text-on-surface-variant mb-6">
          Detailed sessions from configuration will appear here when wired to the API.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {PREVIEW_SESSIONS.map((session) => (
            <div
              key={session.title}
              className="bg-surface-container-low hover:bg-surface-container flex flex-col items-start justify-between gap-6 rounded-xl p-6 shadow-sm transition-all md:flex-row md:items-center"
            >
              <div className="flex items-start gap-4 sm:gap-6">
                <div className="bg-surface-container-high text-primary flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg">
                  <span className="font-label-caps text-label-caps text-outline font-bold uppercase">
                    {session.dayLabel}
                  </span>
                  <span className="font-headline-sm text-headline-sm text-primary font-bold">
                    {session.dayNum}
                  </span>
                </div>
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span
                      className={`bg-surface-container-highest font-code-sm text-code-sm text-primary rounded px-2.5 py-0.5 uppercase ${"badgeAccent" in session ? session.badgeAccent : ""}`}
                    >
                      {session.badge}
                    </span>
                    <span className="font-code-sm text-code-sm text-on-surface-variant">
                      {session.time}
                    </span>
                  </div>
                  <h3 className="font-title-lg text-title-lg text-on-surface font-semibold">
                    {session.title}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    {session.body}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3 self-end md:self-auto">
                <span className="bg-surface-container text-on-surface-variant font-code-sm text-code-sm rounded-full px-3 py-1">
                  {session.venue}
                </span>
                <Link
                  href="/programme"
                  className="bg-surface-container-high hover:bg-surface-container-highest text-primary flex h-9 w-9 items-center justify-center rounded-lg"
                >
                  <MaterialIcon name="chevron_right" className="text-lg" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
