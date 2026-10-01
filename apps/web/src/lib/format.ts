export function formatEventDateRange(startsAt: string, endsAt: string | null): string {
  const start = new Date(startsAt);
  const end = endsAt ? new Date(endsAt) : null;

  const dateOpts: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
  };

  if (!end || start.toDateString() === end.toDateString()) {
    return start.toLocaleDateString("en-GB", {
      ...dateOpts,
      weekday: "long",
    });
  }

  const sameMonth =
    start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();

  if (sameMonth) {
    return `${start.toLocaleDateString("en-GB", { day: "numeric" })} – ${end.toLocaleDateString("en-GB", dateOpts)}`;
  }

  return `${start.toLocaleDateString("en-GB", dateOpts)} – ${end.toLocaleDateString("en-GB", dateOpts)}`;
}

/** Hero typography: day span only, e.g. "18–22" */
export function formatHeroDaySpan(startsAt: string, endsAt: string | null): string {
  const start = new Date(startsAt);
  const end = endsAt ? new Date(endsAt) : null;
  if (!end || start.getDate() === end.getDate()) {
    return String(start.getDate());
  }
  const sameMonth =
    start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  if (sameMonth) {
    return `${start.getDate()}–${end.getDate()}`;
  }
  return `${start.getDate()} ${start.toLocaleDateString("en-GB", { month: "short" })} – ${end.getDate()} ${end.toLocaleDateString("en-GB", { month: "short" })}`;
}

export function formatHeroMonthYear(startsAt: string): string {
  return new Date(startsAt)
    .toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    .toUpperCase();
}

export function formatCampaignDateShort(startsAt: string, endsAt: string | null): string {
  const start = new Date(startsAt);
  const end = endsAt ? new Date(endsAt) : null;

  if (!end) {
    return start.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  const sameMonth =
    start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();

  if (sameMonth) {
    return `${start.getDate()}–${end.getDate()} ${start.toLocaleDateString("en-GB", { month: "long", year: "numeric" }).toUpperCase()}`;
  }

  return formatEventDateRange(startsAt, endsAt).toUpperCase();
}

export function formatVenueLine(venue: {
  name?: string | null;
  city?: string | null;
  country?: string | null;
}): string | null {
  const parts = [venue.name, venue.city, venue.country].filter(Boolean);
  if (parts.length === 0) return null;
  if (venue.name && venue.city)
    return `${venue.name} · ${venue.city}${venue.country ? `, ${venue.country}` : ""}`;
  return parts.join(" · ");
}

export function formatSessionTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
