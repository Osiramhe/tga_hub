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

export function formatVenueLine(venue: { name: string; city: string; country: string }): string {
  return `${venue.name} · ${venue.city}, ${venue.country}`;
}
