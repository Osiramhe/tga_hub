"use client";

import { useEffect, useState } from "react";

interface CountdownGridProps {
  targetDate: string;
  variant?: "hero" | "light";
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

export function CountdownGrid({ targetDate, variant = "light" }: CountdownGridProps) {
  const [values, setValues] = useState<CountdownValues>(() => computeCountdown(targetDate));

  useEffect(() => {
    const tick = () => setValues(computeCountdown(targetDate));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetDate]);

  const isHero = variant === "hero";
  const cellClass = isHero
    ? "flex flex-col items-center justify-center rounded border border-white/5 bg-surface-container-high/10 p-2"
    : "bg-surface-container-low flex flex-col items-center justify-center rounded-lg p-3 shadow-sm";

  const units = [
    { label: "Days", value: values.days, accent: isHero ? "text-white" : "text-on-surface" },
    { label: "Hours", value: values.hours, accent: isHero ? "text-white" : "text-on-surface" },
    { label: "Minutes", value: values.minutes, accent: isHero ? "text-white" : "text-on-surface" },
    {
      label: "Seconds",
      value: values.seconds,
      accent: isHero ? "text-secondary" : "text-secondary",
    },
  ] as const;

  return (
    <div
      className={
        isHero
          ? "p-space-sm sm:p-space-md grid grid-cols-4 gap-2 rounded-xl border border-white/10 bg-black/50 shadow-inner backdrop-blur-md sm:gap-3"
          : "grid grid-cols-4 gap-2.5 text-center sm:gap-4"
      }
      aria-live="polite"
    >
      {units.map((unit) => (
        <div key={unit.label} className={cellClass}>
          <span
            className={`font-headline-md sm:font-headline-lg text-headline-md sm:text-headline-lg font-bold tabular-nums leading-none tracking-tight ${unit.accent}`}
          >
            {unit.value}
          </span>
          <span
            className={`font-mono-telemetry mt-1 text-[10px] uppercase tracking-widest ${isHero && unit.label === "Seconds" ? "text-secondary/90" : isHero ? "text-surface-variant" : "text-on-surface-variant"}`}
          >
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}
