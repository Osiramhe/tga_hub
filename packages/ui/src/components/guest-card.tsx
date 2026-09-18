import type { ReactNode } from "react";

import { cn } from "../utils/cn";

export interface GuestCardProps {
  name: string;
  title?: string | null;
  bio?: string | null;
  imageUrl?: string | null;
  featured?: boolean;
  imageSlot?: ReactNode;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function GuestCard({
  name,
  title,
  bio,
  imageUrl,
  featured = false,
  imageSlot,
}: GuestCardProps) {
  return (
    <article className={cn("gah-guest-card", featured && "gah-guest-card--featured")}>
      <div className="gah-guest-card__media">
        {imageSlot ??
          (imageUrl ? (
            <img src={imageUrl} alt="" className="gah-guest-card__image" loading="lazy" />
          ) : (
            <span className="gah-guest-card__initials" aria-hidden="true">
              {getInitials(name)}
            </span>
          ))}
      </div>
      <div className="gah-guest-card__body">
        {featured && <span className="gah-guest-card__badge">Featured Guest</span>}
        <h3 className="gah-guest-card__name">{name}</h3>
        {title && <p className="gah-guest-card__title">{title}</p>}
        {bio && <p className="gah-guest-card__bio">{bio}</p>}
      </div>
    </article>
  );
}

export function GuestGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("gah-guest-grid", className)}>{children}</div>;
}
