"use client";

import { CountdownGrid } from "@/components/stitch/countdown-grid";

interface CountdownBandProps {
  targetDate: string;
  prominent?: boolean;
}

export function CountdownBand({ targetDate, prominent = true }: CountdownBandProps) {
  if (!prominent) return null;

  return (
    <section
      className="bg-surface-container relative w-full py-10 shadow-md"
      aria-labelledby="countdown-heading"
    >
      <div className="px-gutter-sm lg:px-gutter-lg mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex flex-col text-center md:text-left">
          <span
            id="countdown-heading"
            className="font-label-caps text-label-caps text-primary uppercase tracking-[0.25em]"
          >
            Solemn Countdown
          </span>
          <p className="font-headline-sm text-headline-sm text-on-surface font-semibold">
            Until the Solemn Convocation Commences
          </p>
          <span className="font-body-sm text-body-sm text-outline">
            18 November 2026 • 18:00 GMT+1 Opening Session
          </span>
        </div>
        <CountdownGrid targetDate={targetDate} />
      </div>
    </section>
  );
}
