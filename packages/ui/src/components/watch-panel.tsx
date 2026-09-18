import type { ReactNode } from "react";

import { cn } from "../utils/cn";
import { Text } from "./typography";

export interface WatchPanelProps {
  headline: string;
  description?: string;
  action?: ReactNode;
  live?: boolean;
  className?: string;
}

export function WatchPanel({
  headline,
  description,
  action,
  live = false,
  className,
}: WatchPanelProps) {
  return (
    <div className={cn("gah-watch-panel", live && "gah-watch-panel--live", className)}>
      {live && (
        <div className="gah-watch-panel__live-badge">
          <span aria-hidden="true">●</span>
          Live Now
        </div>
      )}
      <Text variant="h2" inverse={live} balance>
        {headline}
      </Text>
      {description && (
        <Text
          variant="body-md"
          muted={!live}
          inverse={live}
          style={{ marginTop: "var(--gah-space-1)", opacity: live ? 0.85 : undefined }}
        >
          {description}
        </Text>
      )}
      {action && <div style={{ marginTop: "var(--gah-space-3)" }}>{action}</div>}
    </div>
  );
}
