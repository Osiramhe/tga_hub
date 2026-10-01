import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type {
  AdminDeviceAnalyticsData,
  AdminGeoAnalyticsData,
  AdminRegistrationAnalyticsData,
  AdminSourceAnalyticsData,
  AdminTrafficAnalyticsData,
} from "@gah/types";

import { PrismaService } from "../prisma/prisma.service";

import {
  AdminAnalyticsFiltersService,
  type ResolvedAdminAnalyticsFilters,
} from "./admin-analytics-filters";
import { bucketKey, chooseTimeseriesGranularity, conversionRate } from "./analytics-math";
import { parseBrowser, parseDeviceCategory, parseOs } from "./device-parse";

const SHARE_EVENTS = ["whatsapp_share", "native_share", "copy_link"] as const;

@Injectable()
export class AdminAnalyticsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AdminAnalyticsFiltersService) private readonly filters: AdminAnalyticsFiltersService,
  ) {}

  async getTraffic(
    eventSlug: string,
    query: Record<string, string | undefined>,
  ): Promise<{
    data: AdminTrafficAnalyticsData;
    filters: ResolvedAdminAnalyticsFilters;
  }> {
    const { event, resolved } = await this.resolveEventFilters(eventSlug, query);
    const sessionWhere = this.filters.sessionWhere(resolved);
    const eventWhere = this.filters.eventWhere(resolved);

    const [
      sessions,
      pageViews,
      registrationStarts,
      registrations,
      watchClicks,
      shareActions,
      sessionRows,
      registrationRows,
    ] = await Promise.all([
      this.prisma.attributionSession.count({ where: sessionWhere }),
      this.prisma.attributionEvent.count({ where: { ...eventWhere, eventType: "visit" } }),
      this.prisma.attributionEvent.count({
        where: { ...eventWhere, eventType: "registration_start" },
      }),
      this.prisma.registration.count({
        where: { ...this.filters.registrationWhere(event.id, resolved), status: "confirmed" },
      }),
      this.prisma.attributionEvent.count({ where: { ...eventWhere, eventType: "watch_click" } }),
      this.prisma.attributionEvent.count({
        where: { ...eventWhere, eventType: { in: [...SHARE_EVENTS] } },
      }),
      this.prisma.attributionSession.findMany({
        where: sessionWhere,
        select: { createdAt: true, sessionToken: true },
      }),
      this.prisma.registration.findMany({
        where: { ...this.filters.registrationWhere(event.id, resolved), status: "confirmed" },
        select: { registeredAt: true },
      }),
    ]);

    const uniqueVisitors = new Set(sessionRows.map((s) => s.sessionToken)).size;
    const granularity = chooseTimeseriesGranularity(resolved.start, resolved.end);
    const timeseries = this.buildTimeseries(sessionRows, registrationRows, granularity);

    return {
      filters: resolved,
      data: {
        summary: {
          visitors: sessions,
          uniqueVisitors,
          sessions,
          pageViews,
          registrationStarts,
          registrations,
          watchClicks,
          shareActions,
        },
        timeseries,
        granularity,
      },
    };
  }

  async getRegistrationAnalytics(
    eventSlug: string,
    query: Record<string, string | undefined>,
  ): Promise<{ data: AdminRegistrationAnalyticsData; filters: ResolvedAdminAnalyticsFilters }> {
    const { event, resolved } = await this.resolveEventFilters(eventSlug, query);
    const sessionWhere = this.filters.sessionWhere(resolved);
    const eventWhere = this.filters.eventWhere(resolved);

    const [visitors, registerClicks, registrationStarts, submissions, confirmedRegistrations] =
      await Promise.all([
        this.prisma.attributionSession.count({ where: sessionWhere }),
        this.prisma.attributionEvent.count({
          where: { ...eventWhere, eventType: "register_click" },
        }),
        this.prisma.attributionEvent.count({
          where: { ...eventWhere, eventType: "registration_start" },
        }),
        this.prisma.attributionEvent.count({
          where: { ...eventWhere, eventType: "registration_submit" },
        }),
        this.prisma.registration.count({
          where: { ...this.filters.registrationWhere(event.id, resolved), status: "confirmed" },
        }),
      ]);

    const funnel = [
      { key: "visitors", label: "Visitors (sessions)", count: visitors },
      { key: "register_click", label: "Registration CTA", count: registerClicks },
      { key: "registration_start", label: "Registration start", count: registrationStarts },
      { key: "registration_submit", label: "Registration submit", count: submissions },
      {
        key: "registration_complete",
        label: "Confirmed registration",
        count: confirmedRegistrations,
      },
    ];

    return {
      filters: resolved,
      data: {
        funnel,
        registerClicks,
        registrationStarts,
        submissions,
        confirmedRegistrations,
        rates: {
          ctaRate: {
            label: "Registration CTA rate (clicks / visitors)",
            value: conversionRate(registerClicks, visitors),
          },
          startRate: {
            label: "Registration start rate (starts / visitors)",
            value: conversionRate(registrationStarts, visitors),
          },
          submissionRate: {
            label: "Submission rate (submissions / starts)",
            value: conversionRate(submissions, registrationStarts),
          },
          completionRate: {
            label: "Completion rate (confirmed / starts)",
            value: conversionRate(confirmedRegistrations, registrationStarts),
          },
        },
      },
    };
  }

  async getSourceBreakdown(
    eventSlug: string,
    query: Record<string, string | undefined>,
    dimension: "source" | "channel" | "campaign" | "mediaPartner" | "asset",
  ): Promise<{ data: AdminSourceAnalyticsData; filters: ResolvedAdminAnalyticsFilters }> {
    const { event, resolved } = await this.resolveEventFilters(eventSlug, query);
    const sessionWhere = this.filters.sessionWhere(resolved);

    const sessions = await this.prisma.attributionSession.findMany({
      where: sessionWhere,
      select: {
        id: true,
        campaignId: true,
        sourceId: true,
        channelId: true,
        mediaPartnerId: true,
        campaignAssetId: true,
        utmSource: true,
        utmMedium: true,
      },
    });

    const registrations = await this.prisma.registration.findMany({
      where: { ...this.filters.registrationWhere(event.id, resolved), status: "confirmed" },
      select: {
        id: true,
        campaignId: true,
        mediaPartnerId: true,
        campaignAssetId: true,
        trackingLinkId: true,
      },
    });

    const linkIds = registrations.map((r) => r.trackingLinkId).filter(Boolean) as string[];
    const linkMeta =
      linkIds.length > 0
        ? await this.prisma.trackingLink.findMany({
            where: { id: { in: linkIds } },
            select: { id: true, sourceId: true, channelId: true, marketingCampaignId: true },
          })
        : [];
    const linkById = new Map(linkMeta.map((l) => [l.id, l]));

    const sessionIds = sessions.map((s) => s.id);
    const startsBySession = sessionIds.length
      ? await this.prisma.attributionEvent.groupBy({
          by: ["sessionId"],
          where: {
            sessionId: { in: sessionIds },
            eventType: "registration_start",
            createdAt: { gte: resolved.start, lte: resolved.end },
          },
          _count: { _all: true },
        })
      : [];

    const startsMap = new Map(startsBySession.map((r) => [r.sessionId, r._count._all]));

    type Bucket = {
      key: string;
      label: string;
      sessions: Set<string>;
      registrationStarts: number;
      registrations: number;
    };

    const buckets = new Map<string, Bucket>();

    const ensure = (key: string, label: string) => {
      let row = buckets.get(key);
      if (!row) {
        row = { key, label, sessions: new Set(), registrationStarts: 0, registrations: 0 };
        buckets.set(key, row);
      }
      return row;
    };

    const dimKeyForSession = (s: (typeof sessions)[number]): { key: string; label: string } => {
      switch (dimension) {
        case "source":
          return s.sourceId
            ? { key: s.sourceId, label: s.sourceId }
            : { key: s.utmSource ?? "unattributed", label: s.utmSource ?? "Unattributed" };
        case "channel":
          return s.channelId
            ? { key: s.channelId, label: s.channelId }
            : { key: s.utmMedium ?? "unattributed", label: s.utmMedium ?? "Unattributed" };
        case "campaign":
          return s.campaignId
            ? { key: s.campaignId, label: s.campaignId }
            : { key: "unattributed", label: "Unattributed" };
        case "mediaPartner":
          return s.mediaPartnerId
            ? { key: s.mediaPartnerId, label: s.mediaPartnerId }
            : { key: "none", label: "None" };
        case "asset":
          return s.campaignAssetId
            ? { key: s.campaignAssetId, label: s.campaignAssetId }
            : { key: "none", label: "None" };
        default:
          return { key: "unknown", label: "Unknown" };
      }
    };

    for (const s of sessions) {
      const { key, label } = dimKeyForSession(s);
      const row = ensure(key, label);
      row.sessions.add(s.id);
      row.registrationStarts += startsMap.get(s.id) ?? 0;
    }

    const dimKeyForRegistration = (r: (typeof registrations)[number]): string => {
      const link = r.trackingLinkId ? linkById.get(r.trackingLinkId) : undefined;
      switch (dimension) {
        case "source":
          return link?.sourceId ?? "unattributed";
        case "channel":
          return link?.channelId ?? "unattributed";
        case "campaign":
          return r.campaignId ?? link?.marketingCampaignId ?? "unattributed";
        case "mediaPartner":
          return r.mediaPartnerId ?? "none";
        case "asset":
          return r.campaignAssetId ?? "none";
        default:
          return "unknown";
      }
    };

    for (const r of registrations) {
      const key = dimKeyForRegistration(r);
      const row = ensure(key, key);
      row.registrations += 1;
    }

    await this.applyDimensionLabels(buckets, dimension);

    const rows = [...buckets.values()]
      .map((b) => {
        const visitorCount = b.sessions.size;
        return {
          key: b.key,
          label: b.label,
          visitors: visitorCount,
          sessions: visitorCount,
          registrationStarts: b.registrationStarts,
          registrations: b.registrations,
          conversionRate: conversionRate(b.registrations, visitorCount),
        };
      })
      .sort((a, b) => b.visitors - a.visitors);

    return {
      filters: resolved,
      data: { rows, dimension },
    };
  }

  async getDeviceAnalytics(
    eventSlug: string,
    query: Record<string, string | undefined>,
  ): Promise<{ data: AdminDeviceAnalyticsData; filters: ResolvedAdminAnalyticsFilters }> {
    const { event, resolved } = await this.resolveEventFilters(eventSlug, query);
    const sessions = await this.prisma.attributionSession.findMany({
      where: this.filters.sessionWhere(resolved),
      select: { sessionToken: true, userAgent: true },
    });

    const registrations = await this.prisma.registration.findMany({
      where: { ...this.filters.registrationWhere(event.id, resolved), status: "confirmed" },
      select: { sessionId: true },
    });

    const regSessionTokens = new Set(registrations.map((r) => r.sessionId).filter(Boolean));

    const deviceMap = new Map<string, { visitors: number; registrations: number }>();
    const browserMap = new Map<string, number>();
    const osMap = new Map<string, number>();

    for (const s of sessions) {
      const category = parseDeviceCategory(s.userAgent);
      const device = deviceMap.get(category) ?? { visitors: 0, registrations: 0 };
      device.visitors += 1;
      if (s.sessionToken && regSessionTokens.has(s.sessionToken)) {
        device.registrations += 1;
      }
      deviceMap.set(category, device);

      const browser = parseBrowser(s.userAgent);
      browserMap.set(browser, (browserMap.get(browser) ?? 0) + 1);
      const os = parseOs(s.userAgent);
      osMap.set(os, (osMap.get(os) ?? 0) + 1);
    }

    return {
      filters: resolved,
      data: {
        devices: [...deviceMap.entries()].map(([deviceCategory, stats]) => ({
          deviceCategory,
          visitors: stats.visitors,
          registrations: stats.registrations,
        })),
        browsers: [...browserMap.entries()]
          .map(([label, visitors]) => ({ label, visitors }))
          .sort((a, b) => b.visitors - a.visitors),
        operatingSystems: [...osMap.entries()]
          .map(([label, visitors]) => ({ label, visitors }))
          .sort((a, b) => b.visitors - a.visitors),
      },
    };
  }

  getGeoAnalytics(): AdminGeoAnalyticsData {
    return {
      available: false,
      message: "Geographic breakdown is not captured in current attribution events.",
      countries: [],
      regions: [],
      cities: [],
    };
  }

  private async resolveEventFilters(
    eventSlug: string,
    query: Record<string, string | undefined>,
  ): Promise<{ event: { id: string }; resolved: ResolvedAdminAnalyticsFilters }> {
    const event = await this.prisma.event.findUnique({
      where: { slug: eventSlug },
      select: { id: true, startsAt: true, endsAt: true },
    });
    if (!event) throw new NotFoundException("Event not found");

    const resolved = await this.filters.resolve(event.startsAt, event.endsAt, {
      preset: query.preset as import("@gah/types").AdminDatePreset | undefined,
      from: query.from ?? query.start ?? null,
      to: query.to ?? query.end ?? null,
      campaign: query.campaign ?? null,
      source: query.source ?? null,
      channel: query.channel ?? null,
      mediaPartner: query.mediaPartner ?? null,
      asset: query.asset ?? null,
    });

    return { event, resolved };
  }

  private buildTimeseries(
    sessions: { createdAt: Date }[],
    registrations: { registeredAt: Date }[],
    granularity: "hourly" | "daily",
  ) {
    const map = new Map<
      string,
      { bucket: string; visitors: number; sessions: number; registrations: number }
    >();

    for (const s of sessions) {
      const key = bucketKey(s.createdAt, granularity);
      const row = map.get(key) ?? { bucket: key, visitors: 0, sessions: 0, registrations: 0 };
      row.visitors += 1;
      row.sessions += 1;
      map.set(key, row);
    }

    for (const r of registrations) {
      const key = bucketKey(r.registeredAt, granularity);
      const row = map.get(key) ?? { bucket: key, visitors: 0, sessions: 0, registrations: 0 };
      row.registrations += 1;
      map.set(key, row);
    }

    return [...map.values()].sort((a, b) => a.bucket.localeCompare(b.bucket));
  }

  private async applyDimensionLabels(
    buckets: Map<string, { key: string; label: string }>,
    dimension: AdminSourceAnalyticsData["dimension"],
  ) {
    const ids = [...buckets.keys()].filter((k) => !["unattributed", "none", "unknown"].includes(k));
    if (!ids.length) return;

    if (dimension === "source") {
      const rows = await this.prisma.campaignSource.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true },
      });
      for (const r of rows) {
        const b = buckets.get(r.id);
        if (b) b.label = r.name;
      }
      return;
    }
    if (dimension === "channel") {
      const rows = await this.prisma.campaignChannel.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true },
      });
      for (const r of rows) {
        const b = buckets.get(r.id);
        if (b) b.label = r.name;
      }
      return;
    }
    if (dimension === "campaign") {
      const rows = await this.prisma.marketingCampaign.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true },
      });
      for (const r of rows) {
        const b = buckets.get(r.id);
        if (b) b.label = r.name;
      }
      return;
    }
    if (dimension === "mediaPartner") {
      const rows = await this.prisma.mediaPartner.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true },
      });
      for (const r of rows) {
        const b = buckets.get(r.id);
        if (b) b.label = r.name;
      }
      return;
    }
    if (dimension === "asset") {
      const rows = await this.prisma.campaignAsset.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true },
      });
      for (const r of rows) {
        const b = buckets.get(r.id);
        if (b) b.label = r.name;
      }
    }
  }
}
