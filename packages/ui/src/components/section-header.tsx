import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../utils/cn";
import { Text } from "./typography";

export interface SectionHeaderProps extends HTMLAttributes<HTMLDivElement> {
  eyebrow?: string;
  title: string;
  description?: string;
  inverse?: boolean;
  action?: ReactNode;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  inverse = false,
  action,
  className,
  ...props
}: SectionHeaderProps) {
  return (
    <div
      className={cn("gah-section-header", inverse && "gah-section-header--inverse", className)}
      {...props}
    >
      {eyebrow && (
        <Text
          variant="overline"
          accent={!inverse}
          inverse={inverse}
          className="gah-section-header__eyebrow"
        >
          {eyebrow}
        </Text>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "var(--gah-space-2)",
        }}
      >
        <Text variant="h1" inverse={inverse} className="gah-section-header__title" balance>
          {title}
        </Text>
        {action}
      </div>
      {description && (
        <Text
          variant="body-lg"
          muted={!inverse}
          inverse={inverse}
          className="gah-section-header__desc"
          style={{ marginTop: "var(--gah-space-1)" }}
        >
          {description}
        </Text>
      )}
    </div>
  );
}
