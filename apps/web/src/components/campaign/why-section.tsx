import { MaterialIcon } from "@/components/stitch/icon";

interface WhySectionProps {
  title: string;
  paragraphs: string[];
}

const PILLARS = [
  {
    index: "Pillar 01",
    icon: "menu_book",
    title: "Spiritual Alignment & Apostolic Doctrine",
    body: "Uncompromising revelatory sound teaching from the scriptures, rectifying theological drift and fortifying the believer for eternal effectiveness.",
    tag: "Unshakable Foundations",
    tagIcon: "verified",
  },
  {
    index: "Pillar 02",
    icon: "local_fire_department",
    title: "Prophetic Impartation & Victorious Living",
    body: "The direct conveyance of spiritual graces to break stagnation, establish victory over life circumstances, and reign in earthly territories.",
    tag: "Mantle Transfer",
    tagIcon: "bolt",
  },
  {
    index: "Pillar 03",
    icon: "hub",
    title: "Global Fellowship & Kingdom Synergy",
    body: "Connecting thousands of ministers, marketplace pioneers, and believers from across nations into a singular triumphal body.",
    tag: "Kingdom Synergy",
    tagIcon: "public",
  },
] as const;

export function WhySection({ title, paragraphs }: WhySectionProps) {
  return (
    <section className="bg-surface-container w-full py-16 shadow-sm lg:py-24">
      <div className="px-gutter-sm lg:px-gutter-lg mx-auto flex w-full max-w-7xl flex-col gap-12">
        <div className="max-w-3xl">
          <span className="font-label-caps text-label-caps text-primary uppercase tracking-[0.25em]">
            Solemn Mandate
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-4 mt-2">{title}</h2>
          {paragraphs.map((paragraph) => (
            <p
              key={paragraph.slice(0, 32)}
              className="font-body-lg text-body-lg text-on-surface-variant mb-4 leading-relaxed"
            >
              {paragraph}
            </p>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className="bg-surface-container-low flex flex-col justify-between rounded-xl p-8 shadow-sm"
            >
              <div>
                <div className="bg-surface-container-high text-primary mb-6 flex h-12 w-12 items-center justify-center rounded-lg">
                  <MaterialIcon name={pillar.icon} className="text-2xl" />
                </div>
                <span className="font-label-caps text-label-caps text-outline uppercase tracking-wider">
                  {pillar.index}
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface mb-3 mt-2">
                  {pillar.title}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  {pillar.body}
                </p>
              </div>
              <div className="bg-surface-container-low text-primary font-label-caps text-label-caps mt-6 flex items-center gap-2 pt-4 uppercase tracking-wider">
                <MaterialIcon name={pillar.tagIcon} className="text-sm" />
                <span>{pillar.tag}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
