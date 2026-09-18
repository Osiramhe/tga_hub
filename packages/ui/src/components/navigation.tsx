import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";

import { cn } from "../utils/cn";

export interface NavLink {
  label: string;
  href: string;
  active?: boolean;
}

export interface NavigationProps extends HTMLAttributes<HTMLElement> {
  brand: string;
  brandHref?: string;
  mark?: string;
  links?: NavLink[];
  actions?: ReactNode;
  dark?: boolean;
  scrolled?: boolean;
}

export function Navigation({
  brand,
  brandHref = "/",
  mark,
  links = [],
  actions,
  dark = false,
  scrolled = false,
  className,
  ...props
}: NavigationProps) {
  return (
    <nav
      className={cn("gah-nav", dark && "gah-nav--dark", scrolled && "gah-nav--scrolled", className)}
      {...props}
    >
      <div className="gah-nav__inner">
        <a href={brandHref} className="gah-nav__brand">
          {mark && <span className="gah-nav__mark">{mark}</span>}
          <span className="gah-nav__logo">{brand}</span>
        </a>

        {links.length > 0 && (
          <ul className="gah-nav__links">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={cn("gah-nav__link", link.active && "gah-nav__link--active")}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}

        {actions && <div className="gah-nav__actions">{actions}</div>}
      </div>
    </nav>
  );
}

export interface TabBarItem {
  label: string;
  href: string;
  icon: ReactNode;
  active?: boolean;
}

export interface TabBarProps extends HTMLAttributes<HTMLElement> {
  items: TabBarItem[];
}

export function TabBar({ items, className, ...props }: TabBarProps) {
  return (
    <nav className={cn("gah-tab-bar", className)} aria-label="Main navigation" {...props}>
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className={cn("gah-tab-bar__item", item.active && "gah-tab-bar__item--active")}
          aria-current={item.active ? "page" : undefined}
        >
          <span className="gah-tab-bar__icon">{item.icon}</span>
          {item.label}
        </a>
      ))}
    </nav>
  );
}

export type NavLinkProps = AnchorHTMLAttributes<HTMLAnchorElement>;
