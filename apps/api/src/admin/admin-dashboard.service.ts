import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { AdminDashboardData, AdminDatePreset, AdminTimeseriesPoint } from "@gah/types";

import { PrismaService } from "../prisma/prisma.service";

import { AdminAnalyticsFiltersService } from "./admin-analytics-filters";
import { buildKpi, toAdminDateRangeMeta } from "./admin-date-range";

const DEFAULT_EVENT_SLUG = "general-assembly-2026";

const REGISTRATION_FUNNEL_EVENTS = [
  "register_click",
  "registration_start",
  "registration_submit",
  "registration_complete",
] as const;

@Injectable()
export class AdminDashboardService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AdminAnalyticsFiltersService) private readonly filters: AdminAnalyticsFiltersService,
  ) {}

  async getDashboard(
    slug: string,
    query: Record<string, string | undefined>,
  ): Promise<{
    data: AdminDashboardData;
    dateRange: ReturnType<typeof toAdminDateRangeMeta>;
    filterMeta: ReturnType<AdminAnalyticsFiltersService["toMeta"]>;
  }> {
    const eventSlug = slug || DEFAULT_EVENT_SLUG;
    const event = await this.prisma.event.findUnique({
      where: { slug: eventSlug },
      select: { id: true, slug: true, eventState: true, startsAt: true, endsAt: true },
    });

    if (!event) {
      throw new NotFoundException(`Event "${eventSlug}" not found`);
    }

    const resolved = await this.filters.resolve(event.startsAt, event.endsAt, {
      preset: (query.preset as AdminDatePreset | undefined) ?? "last_7_days",
      from: query.from ?? query.start ?? null,
      to: query.to ?? query.end ?? null,
      campaign: query.campaign ?? null,
      source: query.source ?? null,
      channel: query.channel ?? null,
      mediaPartner: query.mediaPartner ?? null,
      asset: query.asset ?? null,
    });

    const { start, end } = { start: resolved.start, end: resolved.end };
    const sessionWhere = this.filters.sessionWhere(resolved);
    const eventWhere = this.filters.eventWhere(resolved);
    const registrationWhere = this.filters.registrationWhere(event.id, resolved);

    const previous = await this.previousRange(event.startsAt, event.endsAt, resolved);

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
      this.countSessions(sessionWhere),
      previous
        ? this.countSessions(
            this.filters.sessionWhere({
              ...resolved,
              start: previous.start,
              end: previous.end,
            }),
          )
        : Promise.resolve(null),
      this.countEventsByTypes(eventWhere),
      previous
        ? this.countEventsByTypes(
            this.filters.eventWhere({ ...resolved, start: previous.start, end: previous.end }),
          )
        : Promise.resolve(null),
      this.countRegistrations(registrationWhere),
      previous
        ? this.countRegistrations(
            this.filters.registrationWhere(event.id, {
              ...resolved,
              start: previous.start,
              end: previous.end,
            }),
          )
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

    const timeseries = await this.buildTimeseries(sessionWhere, eventWhere, start, end);

    return {
      data: {
        summary: {
          eventSlug: event.slug,
          eventState: event.eventState,
          kpis,
        },
        timeseries,
      },
      dateRange: toAdminDateRangeMeta(resolved.preset, start, end),
      filterMeta: this.filters.toMeta(resolved),
    };
  }

  private async previousRange(
    startsAt: Date | null,
    endsAt: Date | null,
    resolved: import("./admin-analytics-filters").ResolvedAdminAnalyticsFilters,
  ) {
    const { resolveAdminDateRange } = await import("./admin-date-range");
    const { previous } = resolveAdminDateRange(
      resolved.preset,
      resolved.start.toISOString(),
      resolved.end.toISOString(),
      startsAt,
      endsAt,
    );
    return previous;
  }

  private async countSessions(
    where: import("@prisma/client").Prisma.AttributionSessionWhereInput,
  ): Promise<number> {
    return this.prisma.attributionSession.count({ where });
  }

  private async countRegistrations(
    where: import("@prisma/client").Prisma.RegistrationWhereInput,
  ): Promise<number> {
    return this.prisma.registration.count({
      where: { ...where, status: "confirmed" },
    });
  }

  private async countInviteEvents(eventType: string, start: Date, end: Date): Promise<number> {
    return this.prisma.inviteEvent.count({
      where: { eventType, createdAt: { gte: start, lte: end } },
    });
  }

  private async countEventsByTypes(
    where: import("@prisma/client").Prisma.AttributionEventWhereInput,
  ): Promise<Record<string, number>> {
    const rows = await this.prisma.attributionEvent.groupBy({
      by: ["eventType"],
      where,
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

  private async buildTimeseries(
    sessionWhere: import("@prisma/client").Prisma.AttributionSessionWhereInput,
    eventWhere: import("@prisma/client").Prisma.AttributionEventWhereInput,
    start: Date,
    end: Date,
  ): Promise<AdminTimeseriesPoint[]> {
    const sessions = await this.prisma.attributionSession.findMany({
      where: sessionWhere,
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    });

    const visits = await this.prisma.attributionEvent.findMany({
      where: { AND: [eventWhere, { eventType: "visit" }] },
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
