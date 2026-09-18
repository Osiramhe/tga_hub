"use client";

import { useEffect, useState } from "react";

interface CountdownGridProps {
  targetDate: string;
}

interface CountdownValues {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

function computeCountdown(targetDate: string): CountdownValues {
  const distance = new Date(targetDate).getTime() - Date.now();

  if (distance <= 0) {
    return { days: "00", hours: "00", minutes: "00", seconds: "00" };
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  return {
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  };
}

export function CountdownGrid({ targetDate }: CountdownGridProps) {
  const [values, setValues] = useState<CountdownValues>(() => computeCountdown(targetDate));

  useEffect(() => {
    const tick = () => setValues(computeCountdown(targetDate));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetDate]);

  const units = [
    { label: "Days", value: values.days, accent: "text-primary" },
    { label: "Hours", value: values.hours, accent: "text-on-surface" },
    { label: "Minutes", value: values.minutes, accent: "text-on-surface" },
    { label: "Seconds", value: values.seconds, accent: "text-secondary" },
  ] as const;

  return (
    <div className="grid grid-cols-4 gap-2.5 text-center sm:gap-4" aria-live="polite">
      {units.map((unit) => (
        <div
          key={unit.label}
          className="bg-surface-container-lowest flex min-w-[70px] flex-col items-center justify-center rounded-lg p-3 shadow-sm sm:min-w-[90px] sm:px-5 sm:py-4"
        >
          <span
            className={`font-headline-lg text-headline-lg font-bold tabular-nums ${unit.accent}`}
          >
            {unit.value}
          </span>
          <span className="font-label-caps text-label-caps text-outline mt-0.5 uppercase tracking-wider">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}
