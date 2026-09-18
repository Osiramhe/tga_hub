import { MaterialIcon } from "@/components/stitch/icon";

const GLANCE_ITEMS = [
  {
    index: "01 / Calendar",
    label: "Convocation Dates",
    title: "18–22 Nov 2026",
    body: "Wednesday Evening through Sunday Grand Victory Impartation.",
    icon: "event",
  },
  {
    index: "02 / Domain",
    label: "Physical Host Venue",
    title: "[Venue to be Confirmed]",
    body: "Abuja, Nigeria & Designated Global Satellite Viewing Centers.",
    icon: "pin_drop",
  },
  {
    index: "03 / Horizon",
    label: "Duration & Flow",
    title: "5 Monumental Days",
    body: "Daily Apostolic Symposiums, Miracle Services, and Global Impartations.",
    icon: "schedule",
  },
  {
    index: "04 / Access",
    label: "Convocation Reach",
    title: "Dual Mode Access",
    body: "Accredited in-person entry & multi-language digital live stream.",
    icon: "cast_connected",
  },
] as const;

export function AtAGlanceSection() {
  return (
    <section className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl py-16">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <span className="font-label-caps text-label-caps text-primary uppercase tracking-[0.2em]">
            Assembly Framework
          </span>
          <h3 className="font-headline-md text-headline-md text-on-surface mt-1">At A Glance</h3>
        </div>
        <div className="text-on-surface-variant font-code-sm text-code-sm hidden items-center gap-2 sm:flex">
          <span className="bg-tertiary h-2 w-2 rounded-full" />
          <span>ACCREDITATION OPEN</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        {GLANCE_ITEMS.map((item) => (
          <article
            key={item.index}
            className="bg-surface-container-low hover:bg-surface-container group flex flex-col justify-between rounded-xl p-6 shadow-sm transition-all"
          >
            <div className="mb-6 flex items-center justify-between">
              <div className="bg-surface-container-high text-primary group-hover:bg-primary group-hover:text-on-primary flex h-10 w-10 items-center justify-center rounded-lg transition-colors">
                <MaterialIcon name={item.icon} className="text-2xl" />
              </div>
              <span className="font-label-caps text-label-caps text-outline uppercase tracking-widest">
                {item.index}
              </span>
            </div>
            <div>
              <span className="font-label-caps text-label-caps text-primary mb-1 block uppercase tracking-wider">
                {item.label}
              </span>
              <p className="font-title-lg text-title-lg text-on-surface font-semibold">
                {item.title}
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed">
                {item.body}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
