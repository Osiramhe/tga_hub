import type { ReactNode } from "react";

import { cn } from "../utils/cn";

export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  speaker?: string | null;
  description?: string | null;
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={cn("gah-timeline", className)} aria-label="Event programme">
      {items.map((item) => (
        <li key={item.id} className="gah-timeline__item">
          <span className="gah-timeline__marker" aria-hidden="true" />
          <article className="gah-timeline__card">
            <time className="gah-timeline__time" dateTime={item.time}>
              {formatDisplayTime(item.time)}
            </time>
            <h3 className="gah-timeline__title">{item.title}</h3>
            {item.speaker && <p className="gah-timeline__speaker">{item.speaker}</p>}
            {item.description && <p className="gah-timeline__description">{item.description}</p>}
          </article>
        </li>
      ))}
    </ol>
  );
}

function formatDisplayTime(iso: string): ReactNode {
  const date = new Date(iso);
  return date.toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
