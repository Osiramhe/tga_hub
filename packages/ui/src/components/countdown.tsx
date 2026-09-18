"use client";

import { useEffect, useState } from "react";

import { cn } from "../utils/cn";

export interface CountdownProps {
  targetDate: string;
  variant?: "dark" | "light";
  className?: string;
  onComplete?: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeLeft(target: Date): TimeLeft | null {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return null;

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

export function Countdown({ targetDate, variant = "dark", className, onComplete }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(() =>
    calculateTimeLeft(new Date(targetDate)),
  );

  useEffect(() => {
    const target = new Date(targetDate);
    const interval = setInterval(() => {
      const next = calculateTimeLeft(target);
      setTimeLeft(next);
      if (!next) {
        clearInterval(interval);
        onComplete?.();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate, onComplete]);

  if (!timeLeft) {
    return (
      <div
        className={cn("gah-countdown", variant === "light" && "gah-countdown--light", className)}
        role="timer"
        aria-live="polite"
        aria-label="Event has started"
      >
        <p className="gah-text-h3" style={{ color: "var(--gah-color-gold-400)" }}>
          The assembly has begun
        </p>
      </div>
    );
  }

  const units = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Minutes", value: timeLeft.minutes },
    { label: "Seconds", value: timeLeft.seconds },
  ];

  return (
    <div
      className={cn("gah-countdown", variant === "light" && "gah-countdown--light", className)}
      role="timer"
      aria-live="polite"
      aria-label={`Countdown to event: ${timeLeft.days} days, ${timeLeft.hours} hours, ${timeLeft.minutes} minutes, ${timeLeft.seconds} seconds remaining`}
    >
      {units.map((unit) => (
        <div key={unit.label} className="gah-countdown__unit">
          <span className="gah-countdown__value" aria-hidden="true">
            {unit.label === "Days" ? unit.value : pad(unit.value)}
          </span>
          <span className="gah-countdown__label">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}
