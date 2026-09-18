import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../utils/cn";

export interface PageProps extends HTMLAttributes<HTMLDivElement> {
  dark?: boolean;
  hasTabBar?: boolean;
  hasBottomCTA?: boolean;
  children: ReactNode;
}

export function Page({
  dark = false,
  hasTabBar = false,
  hasBottomCTA = false,
  className,
  children,
  ...props
}: PageProps) {
  return (
    <div
      className={cn(
        "gah-page",
        dark && "gah-page--dark",
        hasTabBar && "gah-page--has-tab-bar",
        hasBottomCTA && "gah-page--has-bottom-cta",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Container({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("gah-container", className)} {...props}>
      {children}
    </div>
  );
}

export interface HeroProps extends HTMLAttributes<HTMLElement> {
  cinematic?: boolean;
  children: ReactNode;
}

export function Hero({ cinematic = false, className, children, ...props }: HeroProps) {
  return (
    <section className={cn("gah-hero", cinematic && "gah-hero--cinematic", className)} {...props}>
      <div className="gah-hero__content">{children}</div>
    </section>
  );
}

export function Section({ className, children, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn("gah-section", className)} {...props}>
      {children}
    </section>
  );
}

export function Divider({
  gold = false,
  className,
  ...props
}: HTMLAttributes<HTMLHRElement> & { gold?: boolean }) {
  return <hr className={cn(gold ? "gah-divider--gold" : "gah-divider", className)} {...props} />;
}
