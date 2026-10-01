import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { AdminDashboardData, AdminDatePreset, AdminTimeseriesPoint } from "@gah/types";

import { PrismaService } from "../prisma/prisma.service";

import { buildKpi, resolveAdminDateRange, toAdminDateRangeMeta } from "./admin-date-range";

const DEFAULT_EVENT_SLUG = "general-assembly-2026";

const REGISTRATION_FUNNEL_EVENTS = [
  "register_click",
  "registration_start",
  "registration_submit",
  "registration_complete",
] as const;

@Injectable()
export class AdminDashboardService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async getDashboard(
    slug: string,
    preset: AdminDatePreset,
    customStart?: string | null,
    customEnd?: string | null,
  ): Promise<{ data: AdminDashboardData; dateRange: ReturnType<typeof toAdminDateRangeMeta> }> {
    const eventSlug = slug || DEFAULT_EVENT_SLUG;
    const event = await this.prisma.event.findUnique({
      where: { slug: eventSlug },
      select: { id: true, slug: true, eventState: true, startsAt: true, endsAt: true },
    });

    if (!event) {
      throw new NotFoundException(`Event "${eventSlug}" not found`);
    }

    const { current, previous } = resolveAdminDateRange(
      preset,
      customStart,
      customEnd,
      event.startsAt,
      event.endsAt,
    );

    const { start, end } = current;

    const [
      sessions,
      prevSessions,
      eventCounts,
      prevEventCounts,
      confirmedRegistrations,
      prevConfirmedRegistrations,
      inviteOpens,
      prevInviteOpens,
      inviteConversions,
      prevInviteConversions,
    ] = await Promise.all([
      this.countSessions(start, end),
      previous ? this.countSessions(previous.start, previous.end) : Promise.resolve(null),
      this.countEventsByTypes(start, end),
      previous ? this.countEventsByTypes(previous.start, previous.end) : Promise.resolve(null),
      this.countRegistrations(event.id, start, end),
      previous
        ? this.countRegistrations(event.id, previous.start, previous.end)
        : Promise.resolve(null),
      this.countInviteEvents("invite_opened", start, end),
      previous
        ? this.countInviteEvents("invite_opened", previous.start, previous.end)
        : Promise.resolve(null),
      this.countInviteEvents("invite_converted", start, end),
      previous
        ? this.countInviteEvents("invite_converted", previous.start, previous.end)
        : Promise.resolve(null),
    ]);

    const pageViews = eventCounts.visit ?? 0;
    const prevPageViews = prevEventCounts?.visit ?? null;
    const registrationStarts = eventCounts.registration_start ?? 0;
    const prevRegistrationStarts = prevEventCounts?.registration_start ?? null;
    const registrationCompletes = confirmedRegistrations;
    const prevRegistrationCompletes = prevConfirmedRegistrations;

    const conversionRate =
      sessions > 0 ? Math.round((registrationCompletes / sessions) * 1000) / 10 : 0;

    const kpis = [
      buildKpi("total_visitors", "Total visitors (sessions)", sessions, prevSessions),
      buildKpi("unique_visitors", "Unique sessions", sessions, prevSessions),
      buildKpi("page_views", "Page views", pageViews, prevPageViews),
      buildKpi(
        "registration_starts",
        "Registration starts",
        registrationStarts,
        prevRegistrationStarts,
      ),
      buildKpi(
        "registrations_completed",
        "Confirmed registrations",
        registrationCompletes,
        prevRegistrationCompletes,
      ),
      {
        key: "registration_conversion_rate",
        label: "Registration conversion (confirmed / sessions)",
        value: conversionRate,
        previousValue: null,
        change: null,
        changePercent: null,
        hasBaseline: sessions > 0,
      },
      buildKpi("share_invite_opens", "Invite link visits", inviteOpens, prevInviteOpens),
      buildKpi(
        "share_invite_registrations",
        "Invite conversions (tracked)",
        inviteConversions,
        prevInviteConversions,
      ),
      buildKpi(
        "watch_clicks",
        "Watch CTA clicks",
        eventCounts.watch_click ?? 0,
        prevEventCounts?.watch_click ?? null,
      ),
      buildKpi(
        "directions_clicks",
        "Directions clicks",
        eventCounts.directions ?? 0,
        prevEventCounts?.directions ?? null,
      ),
      buildKpi(
        "notification_opt_ins",
        "Notification opt-ins",
        eventCounts.notification_subscription ?? 0,
        prevEventCounts?.notification_subscription ?? null,
      ),
    ];

    const timeseries = await this.buildTimeseries(start, end);

    return {
      data: {
        summary: {
          eventSlug: event.slug,
          eventState: event.eventState,
          kpis,
        },
        timeseries,
      },
      dateRange: toAdminDateRangeMeta(preset, start, end),
    };
  }

  private async countSessions(start: Date, end: Date): Promise<number> {
    return this.prisma.attributionSession.count({
      where: { createdAt: { gte: start, lte: end } },
    });
  }

  private async countRegistrations(eventId: string, start: Date, end: Date): Promise<number> {
    return this.prisma.registration.count({
      where: { eventId, registeredAt: { gte: start, lte: end }, status: "confirmed" },
    });
  }

  private async countInviteEvents(eventType: string, start: Date, end: Date): Promise<number> {
    return this.prisma.inviteEvent.count({
      where: { eventType, createdAt: { gte: start, lte: end } },
    });
  }

  private async countEventsByTypes(start: Date, end: Date): Promise<Record<string, number>> {
    const rows = await this.prisma.attributionEvent.groupBy({
      by: ["eventType"],
      where: { createdAt: { gte: start, lte: end } },
      _count: { _all: true },
    });

    const out: Record<string, number> = {};
    for (const row of rows) {
      out[row.eventType] = row._count._all;
    }
    for (const key of REGISTRATION_FUNNEL_EVENTS) {
      out[key] ??= 0;
    }
    return out;
  }

  private async buildTimeseries(start: Date, end: Date): Promise<AdminTimeseriesPoint[]> {
    const sessions = await this.prisma.attributionSession.findMany({
      where: { createdAt: { gte: start, lte: end } },
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    });

    const visits = await this.prisma.attributionEvent.findMany({
      where: {
        createdAt: { gte: start, lte: end },
        eventType: "visit",
      },
      select: { createdAt: true, sessionId: true },
      orderBy: { createdAt: "asc" },
    });

    const bucketMs = Math.max(
      3600000,
      Math.ceil((end.getTime() - start.getTime()) / 24 / 3600000) * 3600000,
    );

    const buckets = new Map<string, AdminTimeseriesPoint>();

    const bucketKey = (d: Date) => {
      const t = Math.floor(d.getTime() / bucketMs) * bucketMs;
      return new Date(t).toISOString();
    };

    for (const s of sessions) {
      const key = bucketKey(s.createdAt);
      const row = buckets.get(key) ?? {
        bucket: key,
        visitors: 0,
        sessions: 0,
        pageViews: 0,
      };
      row.sessions += 1;
      row.visitors += 1;
      buckets.set(key, row);
    }

    for (const v of visits) {
      const key = bucketKey(v.createdAt);
      const row = buckets.get(key) ?? {
        bucket: key,
        visitors: 0,
        sessions: 0,
        pageViews: 0,
      };
      row.pageViews += 1;
      buckets.set(key, row);
    }

    return [...buckets.values()].sort((a, b) => a.bucket.localeCompare(b.bucket));
  }
}
