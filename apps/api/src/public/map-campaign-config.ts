import type {
  CampaignConfig,
  CampaignFaq,
  CampaignMinister,
  EventState,
  LiveUpdate,
  LogisticsItem,
  ProgrammeDay,
  ProgrammeSession,
  RegistrationFormConfig,
  RegistrationMode,
} from "@gah/types";
import { DEFAULT_REGISTRATION_FORM_CONFIG } from "@gah/types";
import type {
  Event,
  EventLogistics,
  Faq,
  Guest,
  LiveUpdate as DbLiveUpdate,
  ProgrammeItem,
} from "@prisma/client";

const EVENT_STATES: EventState[] = [
  "PRE_LAUNCH",
  "CAMPAIGN",
  "COUNTDOWN",
  "LIVE_EVENT",
  "POST_EVENT",
];

function parseEventState(value: string): EventState {
  return EVENT_STATES.includes(value as EventState) ? (value as EventState) : "COUNTDOWN";
}

function parseRegistrationMode(value: string | null | undefined): RegistrationMode {
  return value === "EXTERNAL" ? "EXTERNAL" : "HUB";
}

function parseRegistrationFormConfig(raw: unknown): RegistrationFormConfig {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_REGISTRATION_FORM_CONFIG;
  }
  const cfg = raw as Partial<RegistrationFormConfig>;
  return {
    emailEnabled: cfg.emailEnabled ?? DEFAULT_REGISTRATION_FORM_CONFIG.emailEnabled,
    emailRequired: cfg.emailRequired ?? DEFAULT_REGISTRATION_FORM_CONFIG.emailRequired,
    cityStateEnabled: cfg.cityStateEnabled ?? DEFAULT_REGISTRATION_FORM_CONFIG.cityStateEnabled,
    cityStateRequired: cfg.cityStateRequired ?? DEFAULT_REGISTRATION_FORM_CONFIG.cityStateRequired,
    selfReportedSourceEnabled:
      cfg.selfReportedSourceEnabled ?? DEFAULT_REGISTRATION_FORM_CONFIG.selfReportedSourceEnabled,
  };
}

function mapLiveUpdateKind(type: string): LiveUpdate["kind"] {
  const normalized = type.toLowerCase();
  if (normalized === "urgent") return "urgent";
  if (normalized === "programme") return "programme";
  if (normalized === "location" || normalized === "venue") return "venue";
  if (normalized === "stream") return "stream";
  return "info";
}

function mapProgrammeSessionStatus(status: string): ProgrammeSession["status"] {
  const normalized = status.toUpperCase();
  if (normalized === "LIVE") return "live";
  if (normalized === "COMPLETED") return "completed";
  if (normalized === "UPCOMING") return "upcoming";
  return "scheduled";
}

function groupProgrammeByDay(items: ProgrammeItem[]): ProgrammeDay[] {
  const byDay = new Map<string, ProgrammeDay>();

  for (const item of items) {
    const dayKey = item.startTime.toISOString().slice(0, 10);
    const label = item.startTime.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });

    const day =
      byDay.get(dayKey) ??
      ({
        id: dayKey,
        label,
        date: dayKey,
        sessions: [],
      } satisfies ProgrammeDay);

    day.sessions.push({
      id: item.id,
      dayId: dayKey,
      startTime: item.startTime.toISOString(),
      endTime: item.endTime?.toISOString() ?? null,
      title: item.title,
      speaker: item.speaker,
      description: item.description,
      status: mapProgrammeSessionStatus(item.status),
    });

    byDay.set(dayKey, day);
  }

  return [...byDay.values()];
}

function mapLogistics(event: Event, logistics: EventLogistics | null): LogisticsItem[] {
  const items: LogisticsItem[] = [];

  if (event.venueName || event.directionsUrl || event.mapEmbedUrl) {
    items.push({
      id: "logistics-venue",
      type: "venue",
      title: "Venue & Directions",
      body:
        [event.venueName, event.venueAddress, event.venueCity].filter(Boolean).join(", ") || null,
      actionLabel: event.directionsUrl ? "Get Directions" : null,
      actionUrl: event.directionsUrl ?? event.mapEmbedUrl,
    });
  }

  if (logistics?.transportInformation) {
    items.push({
      id: "logistics-transport",
      type: "transport",
      title: "Transport & Shuttles",
      body: logistics.transportInformation,
    });
  }

  if (logistics?.parkingInformation) {
    items.push({
      id: "logistics-parking",
      type: "parking",
      title: "Parking",
      body: logistics.parkingInformation,
    });
  }

  if (logistics?.arrivalInformation) {
    items.push({
      id: "logistics-arrival",
      type: "arrival",
      title: "Arrival Information",
      body: logistics.arrivalInformation,
    });
  }

  return items;
}

export function mapEventToCampaignConfig(
  event: Event & {
    guests: Guest[];
    programmeItems: ProgrammeItem[];
    faqs: Faq[];
    liveUpdates: DbLiveUpdate[];
    logistics: EventLogistics | null;
  },
): CampaignConfig {
  const whyParagraphs = Array.isArray(event.whyBody)
    ? (event.whyBody as string[])
    : typeof event.whyBody === "object" && event.whyBody !== null && "paragraphs" in event.whyBody
      ? ((event.whyBody as { paragraphs: string[] }).paragraphs ?? [])
      : [];

  const ministers: CampaignMinister[] = event.guests.map((guest) => ({
    id: guest.id,
    name: guest.name,
    role: guest.role ?? guest.title,
    description: guest.bio,
    imageUrl: guest.imageUrl,
    featured: guest.isFeatured,
  }));

  const featuredMinister = ministers.find((m) => m.featured) ?? ministers[0] ?? null;

  const liveUpdates: LiveUpdate[] = event.liveUpdates.map((update) => ({
    id: update.id,
    time: (update.publishedAt ?? update.createdAt).toISOString(),
    message: update.title ? `${update.title}: ${update.message}` : update.message,
    kind: mapLiveUpdateKind(update.type),
  }));

  const faqs: CampaignFaq[] = event.faqs.map((faq) => ({
    id: faq.id,
    question: faq.question,
    answer: faq.answer,
  }));

  const venueIsPlaceholder = /to be announced/i.test(
    [event.venueName, event.venueAddress, event.venueCity].filter(Boolean).join(" "),
  );

  return {
    slug: event.slug,
    state: parseEventState(event.eventState),
    title: event.title,
    tagline: event.tagline ?? event.theme,
    scripture: event.scripture ?? "",
    startsAt: event.startsAt.toISOString(),
    endsAt: event.endsAt?.toISOString() ?? event.startsAt.toISOString(),
    venue: venueIsPlaceholder
      ? null
      : {
          name: event.venueName,
          city: event.venueCity,
          address: event.venueAddress,
          mapEmbedUrl: event.mapEmbedUrl,
          directionsUrl: event.directionsUrl,
        },
    registerUrl: event.registerUrl,
    registrationMode: parseRegistrationMode(event.registrationMode),
    registrationActive: event.registrationActive,
    registrationProvider: event.registrationProvider,
    registrationTrackingEnabled: event.registrationTrackingEnabled,
    registrationForm: parseRegistrationFormConfig(event.registrationFormConfig),
    registrationSuccessRedirectUrl: event.registrationSuccessRedirectUrl,
    watchUrl: event.watchUrl ?? "/watch",
    streamUrl: event.streamUrl,
    featuredMinister,
    ministers,
    programme: groupProgrammeByDay(event.programmeItems),
    liveUpdates,
    logistics: mapLogistics(event, event.logistics),
    faqs,
    why:
      event.whyTitle || whyParagraphs.length
        ? {
            title: event.whyTitle ?? "Why General Assembly",
            paragraphs: whyParagraphs.length
              ? whyParagraphs
              : event.subtitle
                ? [event.subtitle]
                : [],
          }
        : null,
    watch: {
      headline: event.watchTitle,
      description: event.watchDescription,
    },
  };
}
