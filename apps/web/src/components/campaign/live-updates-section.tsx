import type { LiveUpdate } from "@gah/types";
import Link from "next/link";

import { MaterialIcon } from "@/components/stitch/icon";

interface LiveUpdatesSectionProps {
  updates: LiveUpdate[];
}

export function LiveUpdatesSection({ updates }: LiveUpdatesSectionProps) {
  return (
    <section id="updates" className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl py-16">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-label-caps text-label-caps text-primary uppercase tracking-[0.25em]">
            Real-Time Telemetry
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mt-2">Live Updates</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Official broadcast notices and convocation alerts during the campaign and event.
          </p>
        </div>
        <Link
          href="/updates"
          className="font-label-md text-label-md text-primary flex items-center gap-1 uppercase tracking-wider hover:underline"
        >
          View all updates
          <MaterialIcon name="arrow_forward" className="text-base" />
        </Link>
      </div>

      {updates.length === 0 ? (
        <div className="bg-surface-container-low rounded-xl p-8 text-center shadow-sm">
          <MaterialIcon name="rss_feed" className="text-outline mb-3 text-4xl" />
          <p className="font-headline-sm text-headline-sm text-on-surface mb-2">
            No live updates yet
          </p>
          <p className="font-body-sm text-body-sm text-on-surface-variant mx-auto max-w-md">
            Real-time updates will appear here when published by the operator during the campaign
            and convocation.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {updates.map((update) => (
            <article key={update.id} className="bg-surface-container-low rounded-xl p-5 shadow-sm">
              <time className="font-code-sm text-code-sm text-outline">{update.time}</time>
              <p className="font-body-md text-body-md text-on-surface mt-1">{update.message}</p>
              <span className="font-label-caps text-label-caps text-primary mt-2 inline-block uppercase tracking-wider">
                {update.kind}
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
