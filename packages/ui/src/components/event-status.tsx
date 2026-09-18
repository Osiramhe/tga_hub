import type { HTMLAttributes } from "react";

import { cn } from "../utils/cn";

export type EventStatusState =
  "PRE_LAUNCH" | "CAMPAIGN" | "COUNTDOWN" | "LIVE_EVENT" | "POST_EVENT";

const labels: Record<EventStatusState, string> = {
  PRE_LAUNCH: "Coming Soon",
  CAMPAIGN: "Registration Open",
  COUNTDOWN: "Countdown",
  LIVE_EVENT: "Live Now",
  POST_EVENT: "Event Concluded",
};

export interface EventStatusProps extends HTMLAttributes<HTMLSpanElement> {
  state: EventStatusState;
  label?: string;
  showDot?: boolean;
}

export function EventStatus({
  state,
  label,
  showDot = true,
  className,
  ...props
}: EventStatusProps) {
  const modifierMap: Record<EventStatusState, string> = {
    PRE_LAUNCH: "pre-launch",
    CAMPAIGN: "campaign",
    COUNTDOWN: "countdown",
    LIVE_EVENT: "live",
    POST_EVENT: "post",
  };
  const modifier = modifierMap[state];

  return (
    <span className={cn("gah-event-status", `gah-event-status--${modifier}`, className)} {...props}>
      {showDot && <span className="gah-event-status__dot" aria-hidden="true" />}
      {label ?? labels[state]}
    </span>
  );
}
