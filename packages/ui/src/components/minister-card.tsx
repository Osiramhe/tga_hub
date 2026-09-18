import type { ReactNode } from "react";

import { cn } from "../utils/cn";

export interface MinisterCardProps {
  name: string;
  role?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  featured?: boolean;
  imageSlot?: ReactNode;
  linkUrl?: string | null;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function MinisterCard({
  name,
  role,
  description,
  imageUrl,
  featured = false,
  imageSlot,
  linkUrl,
}: MinisterCardProps) {
  const content = (
    <>
      <div className="gah-minister-card__media">
        {imageSlot ??
          (imageUrl ? (
            <img src={imageUrl} alt="" className="gah-minister-card__image" loading="lazy" />
          ) : (
            <span className="gah-minister-card__initials" aria-hidden="true">
              {getInitials(name)}
            </span>
          ))}
        <span className="gah-minister-card__ribbon" aria-hidden="true" />
      </div>
      <div className="gah-minister-card__body">
        {featured && <span className="gah-minister-card__badge">Confirmed</span>}
        <h3 className="gah-minister-card__name">{name}</h3>
        {role && <p className="gah-minister-card__role">{role}</p>}
        {description && <p className="gah-minister-card__desc">{description}</p>}
      </div>
    </>
  );

  return (
    <article className={cn("gah-minister-card", featured && "gah-minister-card--featured")}>
      {linkUrl ? (
        <a href={linkUrl} style={{ textDecoration: "none", color: "inherit" }}>
          {content}
        </a>
      ) : (
        content
      )}
    </article>
  );
}

export function MinisterGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("gah-minister-grid", className)}>{children}</div>;
}
