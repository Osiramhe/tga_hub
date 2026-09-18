import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../utils/cn";

interface StateBaseProps extends HTMLAttributes<HTMLDivElement> {
  icon: ReactNode;
  title: string;
  description?: string;
  actions?: ReactNode;
  cinematic?: boolean;
  stateClass: string;
}

function StateBase({
  icon,
  title,
  description,
  actions,
  cinematic = false,
  stateClass,
  className,
  children,
  ...props
}: StateBaseProps) {
  return (
    <div
      className={cn("gah-state", stateClass, cinematic && "gah-state--cinematic", className)}
      {...props}
    >
      <div className="gah-state__icon">{icon}</div>
      <h2 className="gah-state__title">{title}</h2>
      {description && <p className="gah-state__description">{description}</p>}
      {actions && <div className="gah-state__actions">{actions}</div>}
      {children}
    </div>
  );
}

export type EmptyStateProps = Omit<StateBaseProps, "stateClass">;

export function EmptyState(props: EmptyStateProps) {
  return <StateBase {...props} stateClass="gah-state--empty" />;
}

export type SuccessStateProps = Omit<StateBaseProps, "stateClass">;

export function SuccessState({ icon, ...props }: SuccessStateProps) {
  return (
    <StateBase
      {...props}
      icon={<div className="gah-state__ring">{icon}</div>}
      stateClass="gah-state--success"
    />
  );
}
