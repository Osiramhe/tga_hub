import type { ReactNode } from "react";

import { cn } from "../utils/cn";
import { Text } from "./typography";

export interface NotificationOptInProps {
  title?: string;
  description?: string;
  actions?: ReactNode;
  success?: boolean;
  successMessage?: string;
  className?: string;
}

export function NotificationOptIn({
  title = "Get Important Updates",
  description = "Get important General Assembly programme, session and venue updates directly on your device.",
  actions,
  success = false,
  successMessage = "You will receive important General Assembly updates.",
  className,
}: NotificationOptInProps) {
  return (
    <div
      className={cn(
        "gah-notification-opt-in",
        success && "gah-notification-opt-in--success",
        className,
      )}
    >
      {success ? (
        <>
          <Text variant="h3">✓ Live Updates Enabled</Text>
          <Text variant="body-sm" style={{ marginTop: "var(--gah-space-1)" }}>
            {successMessage}
          </Text>
        </>
      ) : (
        <>
          <Text variant="h3">{title}</Text>
          <Text variant="body-sm" muted style={{ marginTop: "var(--gah-space-1)" }}>
            {description}
          </Text>
          {actions && <div className="gah-notification-opt-in__actions">{actions}</div>}
        </>
      )}
    </div>
  );
}
