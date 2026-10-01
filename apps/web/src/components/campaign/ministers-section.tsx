import type { CampaignMinister } from "@gah/types";

import { MaterialIcon } from "@/components/stitch/icon";

interface MinistersSectionProps {
  ministers: CampaignMinister[];
}

export function MinistersSection({ ministers }: MinistersSectionProps) {
  const featured = ministers.find((m) => m.featured) ?? ministers[0];

  return (
    <section id="ministers" className="bg-surface-container-low py-space-xl w-full">
      <div className="px-margin-mobile md:px-margin mx-auto max-w-[1440px]">
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-label-caps text-label-caps text-secondary font-semibold uppercase tracking-widest">
              Plenary Envoys
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mt-2 font-semibold">
              Confirmed Ministers &amp; Guests
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1">
              Published ministers for The General Assembly 2026.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {featured ? (
            <article className="bg-surface-container-low group flex flex-col overflow-hidden rounded-2xl shadow-md transition-all hover:shadow-xl">
              <div className="bg-surface-container-high relative flex h-80 w-full items-center justify-center overflow-hidden">
                <MaterialIcon name="person" className="text-outline text-6xl" />
                <div className="from-surface-container-low via-surface-container-low/40 absolute inset-0 bg-gradient-to-t to-transparent" />
                <div className="absolute left-4 top-4">
                  <span className="bg-primary text-on-primary font-label-caps text-label-caps rounded-full px-3 py-1 font-bold uppercase tracking-wider shadow">
                    Host &amp; Key Minister
                  </span>
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <span className="font-label-caps text-label-caps text-outline uppercase tracking-wider">
                    Koinonia Global
                  </span>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 mt-1 font-semibold">
                    {featured.name}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    {featured.description}
                  </p>
                </div>
                <div className="bg-surface-container-low mt-6 flex items-center justify-between pt-4">
                  <span className="font-code-sm text-code-sm text-primary font-medium">
                    {featured.role}
                  </span>
                  <MaterialIcon
                    name="verified_user"
                    className="text-on-surface-variant group-hover:text-primary transition-colors"
                  />
                </div>
              </div>
            </article>
          ) : null}

          {[1, 2].map((slot) => (
            <article
              key={slot}
              className="bg-surface-container-low group flex flex-col overflow-hidden rounded-2xl shadow-md"
            >
              <div className="bg-surface-container-high relative flex h-80 w-full flex-col items-center justify-center p-6 text-center">
                <div className="bg-surface-container text-outline mb-4 flex h-24 w-24 items-center justify-center rounded-full shadow-inner">
                  <MaterialIcon name="person" className="text-5xl" />
                </div>
                <span className="bg-surface-container-highest text-on-surface-variant font-label-caps text-label-caps rounded-full px-3 py-1 uppercase tracking-wider">
                  Guest Minister
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <span className="font-label-caps text-label-caps text-outline uppercase tracking-wider">
                    To be announced
                  </span>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 mt-1 font-semibold">
                    [Guest Minister to be Announced]
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    Additional ministers will be published when confirmed by the operator.
                  </p>
                </div>
                <div className="bg-surface-container-low mt-6 flex items-center justify-between pt-4">
                  <span className="font-code-sm text-code-sm text-outline">
                    [Session Details Forthcoming]
                  </span>
                  <MaterialIcon name="hourglass_top" className="text-outline" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
