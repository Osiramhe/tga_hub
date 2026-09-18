import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../utils/cn";

type CardVariant = "elevated" | "flat" | "glass" | "dark";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
}

export function Card({ variant = "elevated", className, children, ...props }: CardProps) {
  return (
    <div className={cn("gah-card", `gah-card--${variant}`, className)} {...props}>
      {children}
    </div>
  );
}

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  children?: ReactNode;
}

export function CardHeader({ label, children, className, ...props }: CardHeaderProps) {
  return (
    <div className={cn("gah-card__header", className)} {...props}>
      {label && <span className="gah-card__label">{label}</span>}
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("gah-card__body", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("gah-card__footer", className)} {...props}>
      {children}
    </div>
  );
}

export function CardMedia({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("gah-card__media", className)} {...props}>
      {children}
    </div>
  );
}
