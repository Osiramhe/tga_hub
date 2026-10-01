import {
  ForbiddenException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { AdminAnalyticsFilterParams, AdminRegistrationListData } from "@gah/types";
import type { Prisma } from "@prisma/client";

import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import type { AuthUser } from "../auth/auth.types";

import {
  AdminAnalyticsFiltersService,
  type ResolvedAdminAnalyticsFilters,
} from "./admin-analytics-filters";
import {
  canExportRegistrations,
  canListRegistrationsWithPii,
  registrationPiiAccess,
} from "./admin-pii";
import { buildCsv } from "./csv-export";

const DEFAULT_EVENT_SLUG = "general-assembly-2026";
const MAX_PAGE_SIZE = 100;
const EXPORT_MAX_ROWS = 10_000;
const EXPORT_RATE_WINDOW_MS = 60_000;
const EXPORT_RATE_MAX = 5;

type TrackingLinkContext = {
  slug: string;
  campaignName: string | null;
  sourceName: string | null;
  channelName: string | null;
  mediaPartnerName: string | null;
  assetName: string | null;
};

export interface RegistrationListQuery extends AdminAnalyticsFilterParams {
  eventSlug?: string;
  page?: string;
  pageSize?: string;
  q?: string;
  registrationId?: string;
  phone?: string;
  email?: string;
}

@Injectable()
export class AdminRegistrationsService {
  private readonly exportHits = new Map<string, number[]>();

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AdminAnalyticsFiltersService) private readonly filters: AdminAnalyticsFiltersService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  async list(user: AuthUser, query: RegistrationListQuery): Promise<AdminRegistrationListData> {
    const access = registrationPiiAccess(user.roles);
    if (!canListRegistrationsWithPii(access)) {
      throw new ForbiddenException("Registration records require Technical Operator access");
    }

    const eventSlug = query.eventSlug?.trim() || DEFAULT_EVENT_SLUG;
    const event = await this.prisma.event.findUnique({
      where: { slug: eventSlug },
      select: { id: true, startsAt: true, endsAt: true },
    });
    if (!event) throw new NotFoundException("Event not found");

    const resolved = await this.filters.resolve(event.startsAt, event.endsAt, query);
    const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
    const pageSize = Math.min(
      MAX_PAGE_SIZE,
      Math.max(1, Number.parseInt(query.pageSize ?? "25", 10) || 25),
    );

    const where = this.buildSearchWhere(event.id, resolved, query, access);

    const [total, rows] = await Promise.all([
      this.prisma.registration.count({ where }),
      this.prisma.registration.findMany({
        where,
        orderBy: { registeredAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          fullName: true,
          phone: true,
          email: true,
          city: true,
          state: true,
          attendanceMode: true,
          registeredAt: true,
          status: true,
          campaignId: true,
          source: true,
          channel: true,
          mediaPartnerId: true,
          campaignAssetId: true,
          trackingLinkId: true,
        },
      }),
    ]);

    const labels = await this.loadAttributionLabels(rows);
    const links = await this.loadTrackingLinkContexts(
      rows.map((r) => r.trackingLinkId).filter(Boolean) as string[],
    );

    return {
      items: rows.map((r) => {
        const link = r.trackingLinkId ? links.get(r.trackingLinkId) : undefined;
        return {
          id: r.id,
          fullName: r.fullName,
          phone: r.phone,
          email: r.email,
          city: r.city,
          state: r.state,
          attendanceMode: r.attendanceMode,
          registeredAt: r.registeredAt.toISOString(),
          status: r.status,
          campaignLabel: link?.campaignName ?? labels.campaigns.get(r.campaignId ?? "") ?? null,
          sourceLabel: link?.sourceName ?? r.source ?? null,
          channelLabel: link?.channelName ?? r.channel ?? null,
          mediaPartnerLabel:
            link?.mediaPartnerName ?? labels.partners.get(r.mediaPartnerId ?? "") ?? null,
          assetLabel: link?.assetName ?? labels.assets.get(r.campaignAssetId ?? "") ?? null,
        };
      }),
      total,
      page,
      pageSize,
      piiRestricted: false,
    };
  }

  async exportCsv(
    user: AuthUser,
    query: RegistrationListQuery,
    ip?: string | null,
  ): Promise<{ csv: string; rowCount: number; fields: string[] }> {
    const access = registrationPiiAccess(user.roles);
    if (!canExportRegistrations(access)) {
      throw new ForbiddenException("Registration export requires Technical Operator access");
    }

    this.assertExportRateLimit(user.id);

    const eventSlug = query.eventSlug?.trim() || DEFAULT_EVENT_SLUG;
    const event = await this.prisma.event.findUnique({
      where: { slug: eventSlug },
      select: { id: true, startsAt: true, endsAt: true },
    });
    if (!event) throw new NotFoundException("Event not found");

    const resolved = await this.filters.resolve(event.startsAt, event.endsAt, query);
    const where = this.buildSearchWhere(event.id, resolved, query, access);

    const rows = await this.prisma.registration.findMany({
      where,
      orderBy: { registeredAt: "desc" },
      take: EXPORT_MAX_ROWS,
      select: {
        id: true,
        fullName: true,
        phone: true,
        email: true,
        city: true,
        state: true,
        attendanceMode: true,
        registeredAt: true,
        status: true,
        campaignId: true,
        source: true,
        channel: true,
        mediaPartnerId: true,
        campaignAssetId: true,
        trackingLinkId: true,
      },
    });

    const labels = await this.loadAttributionLabels(rows);
    const links = await this.loadTrackingLinkContexts(
      rows.map((r) => r.trackingLinkId).filter(Boolean) as string[],
    );

    const fields = [
      "registration_id",
      "full_name",
      "phone",
      "email",
      "city",
      "state",
      "attendance_mode",
      "registered_at",
      "status",
      "campaign",
      "source",
      "channel",
      "media_partner",
      "asset",
      "tracking_link",
    ];

    const csvRows = rows.map((r) => {
      const link = r.trackingLinkId ? links.get(r.trackingLinkId) : undefined;
      return [
        r.id,
        r.fullName,
        r.phone,
        r.email ?? "",
        r.city ?? "",
        r.state ?? "",
        r.attendanceMode,
        r.registeredAt.toISOString(),
        r.status,
        link?.campaignName ?? labels.campaigns.get(r.campaignId ?? "") ?? "",
        link?.sourceName ?? r.source ?? "",
        link?.channelName ?? r.channel ?? "",
        link?.mediaPartnerName ?? labels.partners.get(r.mediaPartnerId ?? "") ?? "",
        link?.assetName ?? labels.assets.get(r.campaignAssetId ?? "") ?? "",
        link?.slug ?? "",
      ];
    });

    await this.audit.write({
      userId: user.id,
      action: "REGISTRATION_EXPORT",
      resource: "registration",
      resourceId: event.id,
      ip,
      metadata: {
        filters: {
          preset: resolved.preset,
          start: resolved.start.toISOString(),
          end: resolved.end.toISOString(),
          campaign: resolved.campaignSlug,
          source: resolved.sourceCode,
          channel: resolved.channelCode,
          mediaPartnerId: resolved.mediaPartnerId,
          assetId: resolved.campaignAssetId,
          q: query.q ?? null,
          registrationId: query.registrationId ?? null,
        },
        fields,
        rowCount: rows.length,
      },
    });

    return { csv: buildCsv(fields, csvRows), rowCount: rows.length, fields };
  }

  private buildSearchWhere(
    eventId: string,
    filters: ResolvedAdminAnalyticsFilters,
    query: RegistrationListQuery,
    _access: ReturnType<typeof registrationPiiAccess>,
  ): Prisma.RegistrationWhereInput {
    const where = this.filters.registrationWhere(eventId, filters);
    const and: Prisma.RegistrationWhereInput[] = [where];

    if (query.registrationId?.trim()) {
      and.push({ id: { startsWith: query.registrationId.trim() } });
    }

    if (query.q?.trim()) {
      and.push({
        fullName: { contains: query.q.trim() },
      });
    }

    if (query.phone?.trim()) {
      const digits = query.phone.replace(/\D/g, "");
      if (digits) {
        and.push({ phoneNormalized: { contains: digits } });
      }
    }

    if (query.email?.trim()) {
      and.push({ email: { contains: query.email.trim() } });
    }

    return { AND: and };
  }

  private async loadTrackingLinkContexts(linkIds: string[]) {
    const unique = [...new Set(linkIds)];
    if (!unique.length) return new Map<string, TrackingLinkContext>();

    const rows = await this.prisma.trackingLink.findMany({
      where: { id: { in: unique } },
      select: {
        id: true,
        slug: true,
        source: { select: { name: true } },
        channel: { select: { name: true } },
        marketingCampaign: { select: { name: true } },
        mediaPartner: { select: { name: true } },
        campaignAsset: { select: { name: true } },
      },
    });

    return new Map(
      rows.map((r) => [
        r.id,
        {
          slug: r.slug,
          campaignName: r.marketingCampaign?.name ?? null,
          sourceName: r.source?.name ?? null,
          channelName: r.channel?.name ?? null,
          mediaPartnerName: r.mediaPartner?.name ?? null,
          assetName: r.campaignAsset?.name ?? null,
        },
      ]),
    );
  }

  private async loadAttributionLabels(
    rows: {
      campaignId: string | null;
      mediaPartnerId: string | null;
      campaignAssetId: string | null;
    }[],
  ) {
    const campaignIds = [...new Set(rows.map((r) => r.campaignId).filter(Boolean))] as string[];
    const partnerIds = [...new Set(rows.map((r) => r.mediaPartnerId).filter(Boolean))] as string[];
    const assetIds = [...new Set(rows.map((r) => r.campaignAssetId).filter(Boolean))] as string[];

    const [campaigns, partners, assets] = await Promise.all([
      campaignIds.length
        ? this.prisma.marketingCampaign.findMany({
            where: { id: { in: campaignIds } },
            select: { id: true, name: true },
          })
        : Promise.resolve([]),
      partnerIds.length
        ? this.prisma.mediaPartner.findMany({
            where: { id: { in: partnerIds } },
            select: { id: true, name: true },
          })
        : Promise.resolve([]),
      assetIds.length
        ? this.prisma.campaignAsset.findMany({
            where: { id: { in: assetIds } },
            select: { id: true, name: true },
          })
        : Promise.resolve([]),
    ]);

    return {
      campaigns: new Map(campaigns.map((c) => [c.id, c.name])),
      partners: new Map(partners.map((p) => [p.id, p.name])),
      assets: new Map(assets.map((a) => [a.id, a.name])),
    };
  }

  private assertExportRateLimit(userId: string) {
    const now = Date.now();
    const hits = (this.exportHits.get(userId) ?? []).filter((t) => now - t < EXPORT_RATE_WINDOW_MS);
    if (hits.length >= EXPORT_RATE_MAX) {
      throw new HttpException(
        "Export rate limit exceeded. Try again shortly.",
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    hits.push(now);
    this.exportHits.set(userId, hits);
  }
}
