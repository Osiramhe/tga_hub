import type { ReactNode } from "react";

import { cn } from "../utils/cn";

export interface LiveUpdatesFeedProps {
  children: ReactNode;
  className?: string;
  title?: string;
}

export function LiveUpdatesFeed({
  children,
  className,
  title = "Live Updates",
}: LiveUpdatesFeedProps) {
  return (
    <div className={cn("gah-live-feed", className)}>
      <div className="gah-live-feed__header">
        <span aria-hidden="true">●</span>
        {title}
      </div>
      <ul className="gah-live-feed__list" aria-live="polite" aria-relevant="additions">
        {children}
      </ul>
    </div>
  );
}
