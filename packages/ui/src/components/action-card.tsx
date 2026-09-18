import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../utils/cn";
import { Text } from "./typography";

export interface ActionCardProps extends HTMLAttributes<HTMLElement> {
  title: string;
  description?: string;
  action?: ReactNode;
  dark?: boolean;
}

export function ActionCard({
  title,
  description,
  action,
  dark = false,
  className,
  children,
  ...props
}: ActionCardProps) {
  return (
    <article
      className={cn("gah-action-card", dark && "gah-action-card--dark", className)}
      {...props}
    >
      <Text variant="h3" inverse={dark}>
        {title}
      </Text>
      {description && (
        <Text
          variant="body-sm"
          muted={!dark}
          inverse={dark}
          style={{ opacity: dark ? 0.8 : undefined }}
        >
          {description}
        </Text>
      )}
      {children}
      {action}
    </article>
  );
}
