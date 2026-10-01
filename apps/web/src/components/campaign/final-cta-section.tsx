"use client";

import type { CampaignConfig } from "@gah/types";

import { RegisterAction } from "@/components/campaign/register-actions";
import { hasExternalRegistration, resolveRegisterHref } from "@/lib/campaign/resolve-register-href";

interface FinalCtaSectionProps {
  config: Pick<CampaignConfig, "registerUrl">;
}

export function FinalCtaSection({ config }: FinalCtaSectionProps) {
  const href = resolveRegisterHref(config);
  const external = hasExternalRegistration(config);

  return (
    <section id="register" className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl py-12">
      <div className="bg-surface-container-low relative flex flex-col items-center justify-between gap-8 overflow-hidden rounded-3xl p-8 text-center shadow-xl sm:p-12 md:flex-row md:text-left">
        <div className="relative z-10 max-w-xl">
          <span className="font-label-caps text-label-caps text-primary uppercase tracking-[0.25em]">
            Final Call to Consecration
          </span>
          <h3 className="font-headline-lg text-headline-lg text-on-surface mb-3 mt-2">
            Claim Your Place in the Assembly
          </h3>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Seating reservations and digital delegate accreditation are open to all nations without
            fee.
          </p>
        </div>
        <div className="relative z-10 shrink-0">
          <RegisterAction
            href={href}
            external={external}
            className="from-primary via-primary-fixed to-primary-container text-on-primary font-label-md text-label-md inline-block rounded-xl bg-gradient-to-r px-8 py-4 font-bold uppercase tracking-[0.1em] shadow-lg transition-all hover:brightness-110 active:scale-95"
          >
            Complete Accreditation
          </RegisterAction>
        </div>
      </div>
    </section>
  );
}
