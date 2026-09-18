import type { LogisticsItem } from "@gah/types";
import Link from "next/link";

import { MaterialIcon } from "@/components/stitch/icon";

interface LogisticsSectionProps {
  items: LogisticsItem[];
}

const LOGISTICS_TILES = [
  {
    icon: "location_city",
    title: "Venue & Directions",
    body: "Venue confirmation updates, primary entrance gates, access accreditation points, and parking maps.",
    cta: "Read Protocol",
  },
  {
    icon: "hotel",
    title: "Accommodation Guide",
    body: "Recommended hotels, guest lodges, and partner hospices in proximity with preferential delegate rates.",
    cta: "Explore Hotels",
  },
  {
    icon: "airport_shuttle",
    title: "Transport & Shuttles",
    body: "Airport reception points, designated assembly transit buses, and daily transit departure schedules.",
    cta: "Transit Details",
  },
  {
    icon: "health_and_safety",
    title: "Health & Security",
    body: "Safety directives, medical care stations, child care registration, and venue security clearances.",
    cta: "Safety Protocols",
  },
] as const;

export function LogisticsSection({ items }: LogisticsSectionProps) {
  const hasItems = items.length > 0;

  return (
    <section
      id="logistics"
      className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl py-16 lg:py-24"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-label-caps text-label-caps text-primary uppercase tracking-[0.25em]">
            Convocation Readiness
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mt-2">
            Logistics &amp; Travel Planning
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            {hasItems
              ? "Essential guidance for in-person attendees."
              : "Essential guidance for in-person attendees preparing for arrival in Abuja."}
          </p>
        </div>
        <Link
          href="/logistics"
          className="bg-primary text-on-primary font-label-md text-label-md self-start rounded-lg px-6 py-3 font-bold uppercase tracking-wider shadow-md transition-all hover:brightness-110 active:scale-95 sm:self-auto"
        >
          Plan Your Arrival
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {(hasItems
          ? items.map((item) => ({
              icon: "info",
              title: item.title,
              body: item.body,
              cta: item.actionLabel ?? "Learn more",
            }))
          : LOGISTICS_TILES
        ).map((tile) => (
          <Link
            key={tile.title}
            href="/logistics"
            className="bg-surface-container-low hover:bg-surface-container group flex flex-col justify-between rounded-xl p-6 shadow-sm transition-all"
          >
            <div>
              <div className="bg-surface-container-high text-primary group-hover:bg-primary group-hover:text-on-primary mb-4 flex h-10 w-10 items-center justify-center rounded-lg transition-colors">
                <MaterialIcon name={tile.icon} className="text-2xl" />
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">
                {tile.title}
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                {tile.body}
              </p>
            </div>
            <span className="font-label-caps text-label-caps text-primary mt-4 flex items-center gap-1 uppercase tracking-wider transition-transform group-hover:translate-x-1">
              {tile.cta}
              <MaterialIcon name="arrow_forward" className="text-sm" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
