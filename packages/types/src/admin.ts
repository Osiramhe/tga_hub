import type { ApiResponse } from "./common";

export const ADMIN_ROLE_CODES = [
  "DASHBOARD_VIEWER",
  "TECHNICAL_OPERATOR",
  "TECHNICAL_SUPER_ADMIN",
] as const;

export type AdminRoleCode = (typeof ADMIN_ROLE_CODES)[number];

export const ADMIN_DATE_PRESETS = [
  "today",
  "yesterday",
  "last_7_days",
  "last_30_days",
  "campaign_period",
  "custom",
] as const;

export type AdminDatePreset = (typeof ADMIN_DATE_PRESETS)[number];

export interface AdminDateRange {
  preset: AdminDatePreset;
  start: string;
  end: string;
  timezone: string;
}

export interface AdminKpiMetric {
  key: string;
  label: string;
  value: number;
  previousValue: number | null;
  change: number | null;
  changePercent: number | null;
  hasBaseline: boolean;
}

export interface AdminDashboardSummary {
  eventSlug: string;
  eventState: string;
  kpis: AdminKpiMetric[];
}

export interface AdminTimeseriesPoint {
  bucket: string;
  visitors: number;
  sessions: number;
  pageViews: number;
}

export interface AdminDashboardData {
  summary: AdminDashboardSummary;
  timeseries: AdminTimeseriesPoint[];
}

export type AdminDashboardResponse = ApiResponse<AdminDashboardData> & {
  meta?: {
    timestamp?: string;
    generatedAt: string;
    dateRange: AdminDateRange;
    filters: Record<string, unknown>;
  };
};

export interface AdminAuditEntry {
  id: string;
  userId: string | null;
  actorEmail: string | null;
  action: string;
  resource: string;
  resourceId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  displayName: string | null;
  roles: AdminRoleCode[];
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export type AdminUsersListResponse = ApiResponse<AdminUserRecord[]>;
export type AdminAuditListResponse = ApiResponse<{
  items: AdminAuditEntry[];
  total: number;
  page: number;
  pageSize: number;
}>;
