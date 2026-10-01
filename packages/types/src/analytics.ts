import type { AdminDatePreset, AdminDateRange } from "./admin";
import type { ApiResponse } from "./common";

export interface AdminAnalyticsFilterParams {
  preset?: AdminDatePreset;
  from?: string | null;
  to?: string | null;
  campaign?: string | null;
  source?: string | null;
  channel?: string | null;
  mediaPartner?: string | null;
  asset?: string | null;
}

export interface AdminAnalyticsFilterMeta {
  dateRange: AdminDateRange;
  campaign: string | null;
  source: string | null;
  channel: string | null;
  mediaPartner: string | null;
  asset: string | null;
}

export interface AdminConversionRate {
  value: number | null;
  label: string;
}

export interface AdminFunnelStep {
  key: string;
  label: string;
  count: number;
}

export interface AdminRegistrationAnalyticsData {
  funnel: AdminFunnelStep[];
  registerClicks: number;
  registrationStarts: number;
  submissions: number;
  confirmedRegistrations: number;
  rates: {
    ctaRate: AdminConversionRate;
    startRate: AdminConversionRate;
    submissionRate: AdminConversionRate;
    completionRate: AdminConversionRate;
  };
}

export interface AdminTrafficSummary {
  visitors: number;
  uniqueVisitors: number;
  sessions: number;
  pageViews: number;
  registrationStarts: number;
  registrations: number;
  watchClicks: number;
  shareActions: number;
}

export interface AdminTrafficTimeseriesPoint {
  bucket: string;
  visitors: number;
  sessions: number;
  registrations: number;
}

export interface AdminTrafficAnalyticsData {
  summary: AdminTrafficSummary;
  timeseries: AdminTrafficTimeseriesPoint[];
  granularity: "hourly" | "daily";
}

export interface AdminSourceBreakdownRow {
  key: string;
  label: string;
  visitors: number;
  sessions: number;
  registrationStarts: number;
  registrations: number;
  conversionRate: number | null;
}

export interface AdminSourceAnalyticsData {
  rows: AdminSourceBreakdownRow[];
  dimension: "source" | "channel" | "campaign" | "mediaPartner" | "asset";
}

export interface AdminGeoAnalyticsData {
  available: boolean;
  message: string;
  countries: { label: string; visitors: number; registrations: number }[];
  regions: { label: string; visitors: number; registrations: number }[];
  cities: { label: string; visitors: number; registrations: number }[];
}

export interface AdminDeviceBreakdownRow {
  deviceCategory: string;
  visitors: number;
  registrations: number;
}

export interface AdminDeviceAnalyticsData {
  devices: AdminDeviceBreakdownRow[];
  browsers: { label: string; visitors: number }[];
  operatingSystems: { label: string; visitors: number }[];
}

export interface AdminRegistrationListItem {
  id: string;
  fullName: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  state: string | null;
  attendanceMode: string;
  registeredAt: string;
  status: string;
  campaignLabel: string | null;
  sourceLabel: string | null;
  channelLabel: string | null;
  mediaPartnerLabel: string | null;
  assetLabel: string | null;
}

export interface AdminRegistrationListData {
  items: AdminRegistrationListItem[];
  total: number;
  page: number;
  pageSize: number;
  piiRestricted: boolean;
}

export type AdminTrafficAnalyticsResponse = ApiResponse<AdminTrafficAnalyticsData> & {
  meta?: { filters: AdminAnalyticsFilterMeta };
};

export type AdminRegistrationAnalyticsResponse = ApiResponse<AdminRegistrationAnalyticsData> & {
  meta?: { filters: AdminAnalyticsFilterMeta };
};

export type AdminSourceAnalyticsResponse = ApiResponse<AdminSourceAnalyticsData> & {
  meta?: { filters: AdminAnalyticsFilterMeta };
};

export type AdminRegistrationListResponse = ApiResponse<AdminRegistrationListData>;
