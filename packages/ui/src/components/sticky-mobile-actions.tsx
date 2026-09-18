import type { ReactNode } from "react";

import { cn } from "../utils/cn";

export interface StickyMobileAction {
  id: string;
  label: string;
  href?: string;
  onClick?: () => void;
  icon?: ReactNode;
  primary?: boolean;
}

export interface StickyMobileActionsProps {
  items: StickyMobileAction[];
  className?: string;
}

export function StickyMobileActions({ items, className }: StickyMobileActionsProps) {
  return (
    <nav className={cn("gah-sticky-actions", className)} aria-label="Quick actions">
      {items.map((item) => {
        const classNames = cn(
          "gah-sticky-actions__item",
          item.primary && "gah-sticky-actions__item--primary",
        );

        if (item.href) {
          return (
            <a key={item.id} href={item.href} className={classNames}>
              {item.icon && <span className="gah-sticky-actions__icon">{item.icon}</span>}
              {item.label}
            </a>
          );
        }

        return (
          <button key={item.id} type="button" className={classNames} onClick={item.onClick}>
            {item.icon && <span className="gah-sticky-actions__icon">{item.icon}</span>}
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
