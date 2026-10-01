import type { AdminDatePreset } from "@gah/types";

export type AnalyticsSearchParams = {
  preset?: string;
  from?: string;
  to?: string;
  campaign?: string;
  source?: string;
  channel?: string;
  mediaPartner?: string;
  asset?: string;
};

export function analyticsQueryString(params: AnalyticsSearchParams): string {
  const q = new URLSearchParams();
  if (params.preset) q.set("preset", params.preset);
  if (params.from) q.set("from", params.from);
  if (params.to) q.set("to", params.to);
  if (params.campaign) q.set("campaign", params.campaign);
  if (params.source) q.set("source", params.source);
  if (params.channel) q.set("channel", params.channel);
  if (params.mediaPartner) q.set("mediaPartner", params.mediaPartner);
  if (params.asset) q.set("asset", params.asset);
  return q.toString();
}

export function presetFromParams(params: AnalyticsSearchParams): AdminDatePreset {
  const p = params.preset;
  if (
    p === "today" ||
    p === "yesterday" ||
    p === "last_7_days" ||
    p === "last_30_days" ||
    p === "campaign_period" ||
    p === "custom"
  ) {
    return p;
  }
  return "last_7_days";
}
