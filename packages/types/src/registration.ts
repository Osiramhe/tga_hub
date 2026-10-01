import type { ApiResponse } from "./common";

export const REGISTRATION_MODES = ["HUB", "EXTERNAL"] as const;
export type RegistrationMode = (typeof REGISTRATION_MODES)[number];

export const ATTENDANCE_MODES = ["ONSITE", "ONLINE"] as const;
export type AttendanceMode = (typeof ATTENDANCE_MODES)[number];

export const SELF_REPORTED_SOURCES = [
  "Instagram",
  "Facebook",
  "TikTok",
  "WhatsApp",
  "YouTube",
  "Church",
  "Campus",
  "Friend / Personal Invitation",
  "Billboard",
  "Flyer",
  "Radio",
  "Media Partner",
  "Other",
] as const;

export type SelfReportedSource = (typeof SELF_REPORTED_SOURCES)[number];

export interface RegistrationFormConfig {
  emailEnabled: boolean;
  emailRequired: boolean;
  cityStateEnabled: boolean;
  cityStateRequired: boolean;
  selfReportedSourceEnabled: boolean;
}

export const DEFAULT_REGISTRATION_FORM_CONFIG: RegistrationFormConfig = {
  emailEnabled: true,
  emailRequired: false,
  cityStateEnabled: true,
  cityStateRequired: false,
  selfReportedSourceEnabled: true,
};

export interface SubmitRegistrationInput {
  eventSlug: string;
  fullName: string;
  attendanceMode: AttendanceMode;
  phoneCountryCode: string;
  phoneNational: string;
  inviteCode?: string | null;
  referrerId?: string | null;
  trackingLinkId?: string | null;
  email?: string | null;
  state?: string | null;
  city?: string | null;
  selfReportedSource?: string | null;
  sessionId?: string | null;
  visitorId?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
  utmTerm?: string | null;
  campaignId?: string | null;
  mediaPartnerId?: string | null;
  campaignAssetId?: string | null;
  channel?: string | null;
  source?: string | null;
}

export type RegistrationSubmitStatus = "created" | "already_registered";

export interface RegistrationSubmitResult {
  status: RegistrationSubmitStatus;
  registrationId?: string;
}

export type SubmitRegistrationResponse = ApiResponse<RegistrationSubmitResult>;
