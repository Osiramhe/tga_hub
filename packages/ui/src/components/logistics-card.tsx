import type { ReactNode } from "react";

import { cn } from "../utils/cn";

export interface LogisticsCardProps {
  title: string;
  body?: string | null;
  action?: ReactNode;
  className?: string;
}

export function LogisticsCard({ title, body, action, className }: LogisticsCardProps) {
  return (
    <article className={cn("gah-logistics-card", className)}>
      <h3 className="gah-logistics-card__title">{title}</h3>
      {body && <p className="gah-logistics-card__body">{body}</p>}
      {action && <div style={{ marginTop: "var(--gah-space-2)" }}>{action}</div>}
    </article>
  );
}

export function LogisticsGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("gah-logistics-grid", className)}>{children}</div>;
}
