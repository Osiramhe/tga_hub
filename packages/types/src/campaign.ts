import type { ApiResponse } from "./common";
import type { RegistrationFormConfig, RegistrationMode } from "./registration";

/** Config-driven event lifecycle — UI adapts without separate pages */
export const EVENT_STATES = [
  "PRE_LAUNCH",
  "CAMPAIGN",
  "COUNTDOWN",
  "LIVE_EVENT",
  "POST_EVENT",
] as const;

export type EventState = (typeof EVENT_STATES)[number];

export type LiveUpdateKind = "info" | "urgent" | "programme" | "venue" | "stream";

export interface CampaignMinister {
  id: string;
  name: string;
  role?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  linkUrl?: string | null;
  featured?: boolean;
}

export type ProgrammeSessionStatus = "live" | "upcoming" | "completed" | "scheduled";

export interface ProgrammeSession {
  id: string;
  dayId: string;
  startTime: string;
  endTime?: string | null;
  title: string;
  speaker?: string | null;
  description?: string | null;
  status?: ProgrammeSessionStatus;
}

export interface ProgrammeDay {
  id: string;
  label: string;
  date: string;
  sessions: ProgrammeSession[];
}

export interface LiveUpdate {
  id: string;
  time: string;
  message: string;
  kind: LiveUpdateKind;
}

export interface LogisticsItem {
  id: string;
  type: "venue" | "directions" | "map" | "parking" | "entrances" | "transport" | "arrival";
  title: string;
  body?: string | null;
  actionLabel?: string | null;
  actionUrl?: string | null;
}

export interface CampaignVenue {
  name?: string | null;
  city?: string | null;
  address?: string | null;
  mapEmbedUrl?: string | null;
  directionsUrl?: string | null;
}

export interface CampaignFaq {
  id: string;
  question: string;
  answer: string;
}

export interface CampaignConfig {
  slug: string;
  state: EventState;
  title: string;
  tagline: string;
  scripture: string;
  startsAt: string;
  endsAt: string;
  venue?: CampaignVenue | null;
  registerUrl?: string | null;
  registrationMode?: RegistrationMode;
  registrationActive?: boolean;
  registrationProvider?: string | null;
  registrationTrackingEnabled?: boolean;
  registrationForm?: RegistrationFormConfig | null;
  /** Return URL for the official registration provider after success (hub path or absolute). */
  registrationSuccessRedirectUrl?: string | null;
  watchUrl?: string | null;
  streamUrl?: string | null;
  featuredMinister?: CampaignMinister | null;
  ministers: CampaignMinister[];
  programme: ProgrammeDay[];
  liveUpdates: LiveUpdate[];
  logistics: LogisticsItem[];
  faqs: CampaignFaq[];
  why?: {
    title: string;
    paragraphs: string[];
  } | null;
  watch?: {
    headline?: string | null;
    description?: string | null;
  } | null;
}

export type CampaignApiResponse = ApiResponse<CampaignConfig>;
