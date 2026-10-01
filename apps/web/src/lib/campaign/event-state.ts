import type { CampaignConfig, EventState } from "@gah/types";

import { resolveRegisterHref } from "@/lib/campaign/resolve-register-href";

export interface EventStateContext {
  state: EventState;
  isPreLaunch: boolean;
  isCampaign: boolean;
  isCountdown: boolean;
  isLive: boolean;
  isPostEvent: boolean;
  showCountdown: boolean;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  showRegister: boolean;
  showWatchDominant: boolean;
}

export function getEventStateContext(config: CampaignConfig): EventStateContext {
  const { state, watchUrl, streamUrl } = config;
  const registerHref = resolveRegisterHref(config);
  const watchHref = streamUrl ?? watchUrl ?? "#watch";

  const isPreLaunch = state === "PRE_LAUNCH";
  const isCampaign = state === "CAMPAIGN";
  const isCountdown = state === "COUNTDOWN";
  const isLive = state === "LIVE_EVENT";
  const isPostEvent = state === "POST_EVENT";

  let primaryCtaLabel = "Register to Attend";
  if (isPreLaunch) primaryCtaLabel = "Stay Informed";
  if (isLive) primaryCtaLabel = "Watch Now";
  if (isPostEvent) primaryCtaLabel = "Watch Archive";

  let primaryCtaHref = registerHref;
  if (isLive || isPostEvent) primaryCtaHref = watchHref;
  if (isPreLaunch) primaryCtaHref = "#updates";

  return {
    state,
    isPreLaunch,
    isCampaign,
    isCountdown,
    isLive,
    isPostEvent,
    showCountdown: isCountdown || isCampaign,
    primaryCtaLabel,
    primaryCtaHref,
    showRegister: !isPreLaunch && !isLive && !isPostEvent,
    showWatchDominant: isLive,
  };
}
