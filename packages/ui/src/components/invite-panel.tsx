import type { ReactNode } from "react";

import { cn } from "../utils/cn";
import { Text } from "./typography";

export interface InvitePanelProps {
  headline: string;
  subheadline?: string;
  actions: ReactNode;
  className?: string;
}

export function InvitePanel({ headline, subheadline, actions, className }: InvitePanelProps) {
  return (
    <div className={cn("gah-invite-panel", className)}>
      <Text variant="campaign-md" inverse balance>
        {headline}
      </Text>
      {subheadline && (
        <Text variant="body-md" inverse style={{ marginTop: "var(--gah-space-1)", opacity: 0.8 }}>
          {subheadline}
        </Text>
      )}
      <div className="gah-invite-panel__actions">{actions}</div>
    </div>
  );
}
