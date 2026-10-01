import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import type {
  AdminAnalyticsFilterParams,
  AdminAnalyticsFilterMeta,
  AdminDatePreset,
} from "@gah/types";
import type { Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";

import { resolveAdminDateRange, toAdminDateRangeMeta } from "./admin-date-range";

const MAX_RANGE_MS = 366 * 24 * 60 * 60 * 1000;

export interface ResolvedAdminAnalyticsFilters {
  preset: AdminDatePreset;
  start: Date;
  end: Date;
  marketingCampaignId: string | null;
  sourceId: string | null;
  channelId: string | null;
  mediaPartnerId: string | null;
  campaignAssetId: string | null;
  campaignSlug: string | null;
  sourceCode: string | null;
  channelCode: string | null;
  trackingLinkIds: string[] | null;
}

@Injectable()
export class AdminAnalyticsFiltersService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async resolve(
    eventStartsAt: Date | null,
    eventEndsAt: Date | null,
    query: AdminAnalyticsFilterParams,
  ): Promise<ResolvedAdminAnalyticsFilters> {
    const preset = query.preset ?? "last_7_days";
    const { current } = resolveAdminDateRange(
      preset,
      query.from ?? null,
      query.to ?? null,
      eventStartsAt,
      eventEndsAt,
    );

    if (current.end.getTime() - current.start.getTime() > MAX_RANGE_MS) {
      throw new BadRequestException("Date range cannot exceed 366 days");
    }

    let marketingCampaignId: string | null = null;
    let campaignSlug: string | null = null;
    if (query.campaign?.trim()) {
      const key = query.campaign.trim();
      const campaign = await this.prisma.marketingCampaign.findFirst({
        where: { OR: [{ slug: key }, { id: key }] },
        select: { id: true, slug: true },
      });
      if (!campaign) {
        throw new BadRequestException("Unknown campaign filter");
      }
      marketingCampaignId = campaign.id;
      campaignSlug = campaign.slug;
    }

    let sourceId: string | null = null;
    let sourceCode: string | null = null;
    if (query.source?.trim()) {
      const key = query.source.trim();
      const source = await this.prisma.campaignSource.findFirst({
        where: { OR: [{ id: key }, { code: key }] },
        select: { id: true, code: true },
      });
      if (!source) throw new BadRequestException("Unknown source filter");
      sourceId = source.id;
      sourceCode = source.code;
    }

    let channelId: string | null = null;
    let channelCode: string | null = null;
    if (query.channel?.trim()) {
      const key = query.channel.trim();
      const channel = await this.prisma.campaignChannel.findFirst({
        where: { OR: [{ id: key }, { code: key }] },
        select: { id: true, code: true },
      });
      if (!channel) throw new BadRequestException("Unknown channel filter");
      channelId = channel.id;
      channelCode = channel.code;
    }

    let mediaPartnerId: string | null = null;
    if (query.mediaPartner?.trim()) {
      const key = query.mediaPartner.trim();
      const partner = await this.prisma.mediaPartner.findFirst({
        where: { OR: [{ id: key }, { name: key }] },
        select: { id: true },
      });
      if (!partner) throw new BadRequestException("Unknown media partner filter");
      mediaPartnerId = partner.id;
    }

    let campaignAssetId: string | null = null;
    if (query.asset?.trim()) {
      const key = query.asset.trim();
      const asset = await this.prisma.campaignAsset.findFirst({
        where: { OR: [{ id: key }, { name: key }] },
        select: { id: true },
      });
      if (!asset) throw new BadRequestException("Unknown asset filter");
      campaignAssetId = asset.id;
    }

    let trackingLinkIds: string[] | null = null;
    if (sourceId || channelId) {
      const links = await this.prisma.trackingLink.findMany({
        where: {
          ...(sourceId ? { sourceId } : {}),
          ...(channelId ? { channelId } : {}),
        },
        select: { id: true },
      });
      trackingLinkIds = links.map((l) => l.id);
    }

    return {
      preset,
      start: current.start,
      end: current.end,
      marketingCampaignId,
      sourceId,
      channelId,
      mediaPartnerId,
      campaignAssetId,
      campaignSlug,
      sourceCode,
      channelCode,
      trackingLinkIds,
    };
  }

  toMeta(filters: ResolvedAdminAnalyticsFilters): AdminAnalyticsFilterMeta {
    return {
      dateRange: toAdminDateRangeMeta(filters.preset, filters.start, filters.end),
      campaign: filters.campaignSlug,
      source: filters.sourceCode,
      channel: filters.channelCode,
      mediaPartner: filters.mediaPartnerId,
      asset: filters.campaignAssetId,
    };
  }

  sessionWhere(filters: ResolvedAdminAnalyticsFilters): Prisma.AttributionSessionWhereInput {
    return {
      createdAt: { gte: filters.start, lte: filters.end },
      ...(filters.marketingCampaignId ? { campaignId: filters.marketingCampaignId } : {}),
      ...(filters.sourceId ? { sourceId: filters.sourceId } : {}),
      ...(filters.channelId ? { channelId: filters.channelId } : {}),
      ...(filters.mediaPartnerId ? { mediaPartnerId: filters.mediaPartnerId } : {}),
      ...(filters.campaignAssetId ? { campaignAssetId: filters.campaignAssetId } : {}),
    };
  }

  registrationWhere(
    eventId: string,
    filters: ResolvedAdminAnalyticsFilters,
  ): Prisma.RegistrationWhereInput {
    const where: Prisma.RegistrationWhereInput = {
      eventId,
      registeredAt: { gte: filters.start, lte: filters.end },
    };
    if (filters.marketingCampaignId) where.campaignId = filters.marketingCampaignId;
    if (filters.mediaPartnerId) where.mediaPartnerId = filters.mediaPartnerId;
    if (filters.campaignAssetId) where.campaignAssetId = filters.campaignAssetId;
    if (filters.trackingLinkIds !== null) {
      where.trackingLinkId =
        filters.trackingLinkIds.length > 0 ? { in: filters.trackingLinkIds } : { equals: "" };
    }
    return where;
  }

  eventWhere(filters: ResolvedAdminAnalyticsFilters): Prisma.AttributionEventWhereInput {
    return {
      createdAt: { gte: filters.start, lte: filters.end },
      session: this.sessionWhere(filters),
    };
  }
}
