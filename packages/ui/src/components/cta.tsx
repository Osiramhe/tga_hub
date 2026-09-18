import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../utils/cn";

export interface BottomMobileCTAProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  withTabBar?: boolean;
}

/** Fixed bottom CTA bar — mobile only, respects safe area */
export function BottomMobileCTA({
  children,
  withTabBar = false,
  className,
  ...props
}: BottomMobileCTAProps) {
  return (
    <div
      className={cn("gah-bottom-cta", withTabBar && "gah-bottom-cta--with-tab-bar", className)}
      {...props}
    >
      <div className="gah-bottom-cta__inner">{children}</div>
    </div>
  );
}

export interface HeroCTAProps extends HTMLAttributes<HTMLDivElement> {
  actions: ReactNode;
  hint?: string;
  dark?: boolean;
}

/** Sticky CTA within a hero section */
export function HeroCTA({ actions, hint, dark = false, className, ...props }: HeroCTAProps) {
  return (
    <div className={cn("gah-hero-cta", dark && "gah-hero-cta--dark", className)} {...props}>
      <div className="gah-hero-cta__actions">{actions}</div>
      {hint && <p className="gah-hero-cta__hint">{hint}</p>}
    </div>
  );
}

export interface StickyHeroBarProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  action: ReactNode;
  dark?: boolean;
}

/** Compact sticky bar that appears below nav during hero scroll */
export function StickyHeroBar({
  title,
  subtitle,
  action,
  dark = false,
  className,
  ...props
}: StickyHeroBarProps) {
  return (
    <div
      className={cn("gah-sticky-hero-bar", dark && "gah-sticky-hero-bar--dark", className)}
      {...props}
    >
      <div className="gah-sticky-hero-bar__text">
        <p className="gah-sticky-hero-bar__title">{title}</p>
        {subtitle && <p className="gah-sticky-hero-bar__subtitle">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
