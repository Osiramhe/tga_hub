import type { HTMLAttributes } from "react";

import { cn } from "../utils/cn";

export type LiveUpdateKind = "info" | "urgent" | "programme" | "venue" | "stream";

export interface LiveUpdateCardProps extends HTMLAttributes<HTMLLIElement> {
  time: string;
  message: string;
  kind?: LiveUpdateKind;
}

export function LiveUpdateCard({
  time,
  message,
  kind = "info",
  className,
  ...props
}: LiveUpdateCardProps) {
  return (
    <li className={cn("gah-live-update", `gah-live-update--${kind}`, className)} {...props}>
      <time className="gah-live-update__time" dateTime={time}>
        {time}
      </time>
      <p className="gah-live-update__message">{message}</p>
    </li>
  );
}
