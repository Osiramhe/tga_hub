"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import type { AdminDatePreset } from "@gah/types";

const PRESETS: { id: AdminDatePreset; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "last_7_days", label: "Last 7 days" },
  { id: "last_30_days", label: "Last 30 days" },
  { id: "campaign_period", label: "Campaign period" },
];

export function AdminDatePresetLinks() {
  const params = useSearchParams();
  const active = (params.get("preset") as AdminDatePreset | null) ?? "last_7_days";

  return (
    <div className="flex flex-wrap gap-2">
      {PRESETS.map((preset) => {
        const next = new URLSearchParams(params.toString());
        next.set("preset", preset.id);
        const href = `/admin?${next.toString()}`;
        const selected = active === preset.id;
        return (
          <Link
            key={preset.id}
            href={href}
            className={`font-label-caps text-label-caps rounded-full px-3 py-1.5 uppercase tracking-wider ${
              selected
                ? "bg-secondary text-on-secondary"
                : "border-outline-variant/50 text-on-surface border"
            }`}
          >
            {preset.label}
          </Link>
        );
      })}
    </div>
  );
}
