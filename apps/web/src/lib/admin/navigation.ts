import type { AdminRoleCode } from "@gah/types";

export type AdminNavItem = {
  href: string;
  label: string;
  section: "overview" | "intelligence" | "operations" | "system";
  minRole: AdminRoleCode;
  ready: boolean;
};

export const ADMIN_NAV: AdminNavItem[] = [
  {
    href: "/admin",
    label: "Dashboard",
    section: "overview",
    minRole: "DASHBOARD_VIEWER",
    ready: true,
  },
  {
    href: "/admin/intelligence/campaigns",
    label: "Campaigns",
    section: "intelligence",
    minRole: "DASHBOARD_VIEWER",
    ready: true,
  },
  {
    href: "/admin/intelligence/links",
    label: "Tracking Links",
    section: "intelligence",
    minRole: "DASHBOARD_VIEWER",
    ready: true,
  },
  {
    href: "/admin/intelligence/qr",
    label: "QR Codes",
    section: "intelligence",
    minRole: "DASHBOARD_VIEWER",
    ready: true,
  },
  {
    href: "/admin/intelligence/traffic",
    label: "Traffic",
    section: "intelligence",
    minRole: "DASHBOARD_VIEWER",
    ready: false,
  },
  {
    href: "/admin/intelligence/registrations",
    label: "Registration",
    section: "intelligence",
    minRole: "DASHBOARD_VIEWER",
    ready: false,
  },
  {
    href: "/admin/intelligence/shares",
    label: "Shares & Invites",
    section: "intelligence",
    minRole: "DASHBOARD_VIEWER",
    ready: false,
  },
  {
    href: "/admin/operations/event",
    label: "Event",
    section: "operations",
    minRole: "TECHNICAL_OPERATOR",
    ready: true,
  },
  {
    href: "/admin/operations/programme",
    label: "Programme",
    section: "operations",
    minRole: "TECHNICAL_OPERATOR",
    ready: true,
  },
  {
    href: "/admin/operations/guests",
    label: "Guests",
    section: "operations",
    minRole: "TECHNICAL_OPERATOR",
    ready: true,
  },
  {
    href: "/admin/operations/logistics",
    label: "Logistics",
    section: "operations",
    minRole: "TECHNICAL_OPERATOR",
    ready: true,
  },
  {
    href: "/admin/operations/live-updates",
    label: "Live Updates",
    section: "operations",
    minRole: "TECHNICAL_OPERATOR",
    ready: true,
  },
  {
    href: "/admin/system/audit",
    label: "Audit Logs",
    section: "system",
    minRole: "TECHNICAL_OPERATOR",
    ready: true,
  },
  {
    href: "/admin/system/users",
    label: "Admin Users",
    section: "system",
    minRole: "TECHNICAL_SUPER_ADMIN",
    ready: true,
  },
  {
    href: "/admin/system/health",
    label: "System Health",
    section: "system",
    minRole: "TECHNICAL_OPERATOR",
    ready: false,
  },
];

export const ADMIN_SECTION_LABELS: Record<AdminNavItem["section"], string> = {
  overview: "Overview",
  intelligence: "Intelligence",
  operations: "Operations",
  system: "System",
};
