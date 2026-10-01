import { BrandImage } from "@/components/brand/brand-image";

import { GA_HERO_POSTER_PATH } from "@/config/stitch-assets";

interface WhySectionProps {
  title: string;
  paragraphs: string[];
}

export function WhySection({ title, paragraphs }: WhySectionProps) {
  return (
    <section className="px-margin-mobile py-space-xl md:px-margin mx-auto w-full max-w-[1440px]">
      <div className="space-y-space-lg flex flex-col">
        <div className="gap-space-lg grid grid-cols-1 items-baseline lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="font-label-caps text-label-caps text-secondary mb-2 block font-semibold uppercase tracking-widest">
              Convocation Statement
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold leading-tight tracking-tight">
              {title}
            </h2>
          </div>
          <div className="space-y-space-md flex flex-col lg:col-span-7">
            {paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 40)}
                className={
                  paragraphs.indexOf(paragraph) === 0
                    ? "font-body-xl text-body-xl text-on-surface font-normal leading-relaxed"
                    : "font-body-md text-body-md text-on-surface-variant leading-relaxed"
                }
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div className="bg-surface-container-high relative aspect-[16/9] w-full overflow-hidden rounded-xl shadow-lg sm:aspect-[21/9]">
          <BrandImage
            src={GA_HERO_POSTER_PATH}
            alt="The General Assembly 2026 — More Than Conquerors"
            fill
            className="object-cover"
            unoptimized
          />
          <div className="from-primary/70 absolute inset-0 bg-gradient-to-t via-transparent to-transparent" />
          <div className="bottom-space-md left-space-md right-space-md gap-space-xs text-on-primary absolute flex flex-col justify-between sm:flex-row sm:items-center">
            <div className="gap-space-sm flex items-center">
              <span className="bg-secondary-fixed h-2.5 w-2.5 rounded-full" />
              <span className="font-headline-sm text-headline-sm font-semibold tracking-tight">
                The General Assembly
              </span>
            </div>
            <span className="font-mono-telemetry text-mono-telemetry text-inverse-on-surface uppercase tracking-wider">
              Koinonia Global · {title}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
