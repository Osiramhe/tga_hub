import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import type {
  CampaignAssetRecord,
  CampaignChannelRecord,
  CampaignSourceRecord,
  MarketingCampaignRecord,
  MediaPartnerRecord,
  QrCodeRecord,
  TrackingLinkRecord,
  TrackingLinkStats,
} from "@gah/types";
import { randomBytes } from "node:crypto";

import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { buildPublicGoUrl, normalizeDestination } from "../tracking/redirect-url";

import type {
  CreateAssetDto,
  CreateCampaignDto,
  CreateChannelDto,
  CreateLinkDto,
  CreatePartnerDto,
  CreateQrDto,
  CreateSourceDto,
  UpdateLinkStatusDto,
} from "./dto/marketing.dto";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

@Injectable()
export class AdminMarketingService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  async listCampaigns(): Promise<MarketingCampaignRecord[]> {
    const rows = await this.prisma.marketingCampaign.findMany({ orderBy: { createdAt: "desc" } });
    return rows.map((r) => this.toCampaign(r));
  }

  async createCampaign(
    dto: CreateCampaignDto,
    actorId: string,
    _publicAppUrl: string,
    ip?: string | null,
  ): Promise<MarketingCampaignRecord> {
    const base = slugify(dto.slug ?? dto.name);
    const slug = await this.uniqueCampaignSlug(base);

    const created = await this.prisma.marketingCampaign.create({
      data: {
        slug,
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        status: dto.status ?? "DRAFT",
        eventId: dto.eventId ?? null,
        startsAt: dto.startsAt ? new Date(dto.startsAt) : null,
        endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
        createdById: actorId,
        updatedById: actorId,
      },
    });

    await this.audit.write({
      userId: actorId,
      action: "CAMPAIGN_CREATED",
      resource: "marketing_campaign",
      resourceId: created.id,
      ip,
    });

    return this.toCampaign(created);
  }

  async listSources(): Promise<CampaignSourceRecord[]> {
    const rows = await this.prisma.campaignSource.findMany({ orderBy: { sortOrder: "asc" } });
    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      description: r.description,
      status: r.status,
      sortOrder: r.sortOrder,
    }));
  }

  async createSource(
    dto: CreateSourceDto,
    actorId: string,
    ip?: string | null,
  ): Promise<CampaignSourceRecord> {
    const code = slugify(dto.code ?? dto.name).replace(/-/g, "_");
    const created = await this.prisma.campaignSource.create({
      data: {
        code,
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        status: dto.status ?? "ACTIVE",
        sortOrder: dto.sortOrder ?? 0,
      },
    });
    await this.audit.write({
      userId: actorId,
      action: "CAMPAIGN_SOURCE_CREATED",
      resource: "campaign_source",
      resourceId: created.id,
      ip,
    });
    return {
      id: created.id,
      code: created.code,
      name: created.name,
      description: created.description,
      status: created.status,
      sortOrder: created.sortOrder,
    };
  }

  async listChannels(): Promise<CampaignChannelRecord[]> {
    const rows = await this.prisma.campaignChannel.findMany({ orderBy: { sortOrder: "asc" } });
    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      description: r.description,
      status: r.status,
      sortOrder: r.sortOrder,
    }));
  }

  async createChannel(
    dto: CreateChannelDto,
    actorId: string,
    ip?: string | null,
  ): Promise<CampaignChannelRecord> {
    const code = slugify(dto.code ?? dto.name).replace(/-/g, "_");
    const created = await this.prisma.campaignChannel.create({
      data: {
        code,
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        status: dto.status ?? "ACTIVE",
        sortOrder: dto.sortOrder ?? 0,
      },
    });
    await this.audit.write({
      userId: actorId,
      action: "CAMPAIGN_CHANNEL_CREATED",
      resource: "campaign_channel",
      resourceId: created.id,
      ip,
    });
    return {
      id: created.id,
      code: created.code,
      name: created.name,
      description: created.description,
      status: created.status,
      sortOrder: created.sortOrder,
    };
  }

  async listPartners(): Promise<MediaPartnerRecord[]> {
    const rows = await this.prisma.mediaPartner.findMany({ orderBy: { name: "asc" } });
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      contactEmail: r.contactEmail,
      contactPhone: r.contactPhone,
      status: r.status,
    }));
  }

  async createPartner(
    dto: CreatePartnerDto,
    actorId: string,
    ip?: string | null,
  ): Promise<MediaPartnerRecord> {
    const created = await this.prisma.mediaPartner.create({
      data: {
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        contactEmail: dto.contactEmail?.trim() || null,
        contactPhone: dto.contactPhone?.trim() || null,
        status: dto.status ?? "ACTIVE",
        createdById: actorId,
        updatedById: actorId,
      },
    });
    await this.audit.write({
      userId: actorId,
      action: "MEDIA_PARTNER_CREATED",
      resource: "media_partner",
      resourceId: created.id,
      ip,
    });
    return {
      id: created.id,
      name: created.name,
      description: created.description,
      contactEmail: created.contactEmail,
      contactPhone: created.contactPhone,
      status: created.status,
    };
  }

  async listAssets(campaignId?: string): Promise<CampaignAssetRecord[]> {
    const rows = await this.prisma.campaignAsset.findMany({
      where: campaignId ? { marketingCampaignId: campaignId } : undefined,
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r) => ({
      id: r.id,
      marketingCampaignId: r.marketingCampaignId,
      name: r.name,
      assetType: r.assetType,
      destinationUrl: r.destinationUrl,
      status: r.status,
      sourceId: r.sourceId,
      channelId: r.channelId,
      mediaPartnerId: r.mediaPartnerId,
    }));
  }

  async createAsset(
    dto: CreateAssetDto,
    actorId: string,
    publicAppUrl: string,
    ip?: string | null,
  ): Promise<CampaignAssetRecord> {
    if (dto.destinationUrl) {
      normalizeDestination(dto.destinationUrl, publicAppUrl);
    }
    const created = await this.prisma.campaignAsset.create({
      data: {
        marketingCampaignId: dto.marketingCampaignId,
        name: dto.name.trim(),
        assetType: dto.assetType,
        destinationUrl: dto.destinationUrl?.trim() || null,
        status: dto.status ?? "DRAFT",
        sourceId: dto.sourceId ?? null,
        channelId: dto.channelId ?? null,
        mediaPartnerId: dto.mediaPartnerId ?? null,
        startsAt: dto.startsAt ? new Date(dto.startsAt) : null,
        endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
        createdById: actorId,
        updatedById: actorId,
      },
    });
    await this.audit.write({
      userId: actorId,
      action: "CAMPAIGN_ASSET_CREATED",
      resource: "campaign_asset",
      resourceId: created.id,
      ip,
    });
    return {
      id: created.id,
      marketingCampaignId: created.marketingCampaignId,
      name: created.name,
      assetType: created.assetType,
      destinationUrl: created.destinationUrl,
      status: created.status,
      sourceId: created.sourceId,
      channelId: created.channelId,
      mediaPartnerId: created.mediaPartnerId,
    };
  }

  async listLinks(publicAppUrl: string): Promise<TrackingLinkRecord[]> {
    const rows = await this.prisma.trackingLink.findMany({ orderBy: { createdAt: "desc" } });
    return rows.map((r) => this.toLink(r, publicAppUrl));
  }

  async createLink(
    dto: CreateLinkDto,
    actorId: string,
    publicAppUrl: string,
    ip?: string | null,
  ): Promise<TrackingLinkRecord> {
    normalizeDestination(dto.destinationUrl, publicAppUrl);
    const base = slugify(dto.slug ?? dto.name ?? "ga-link");
    const slug = await this.uniqueLinkSlug(base);

    const created = await this.prisma.trackingLink.create({
      data: {
        slug,
        marketingCampaignId: dto.marketingCampaignId,
        sourceId: dto.sourceId ?? null,
        channelId: dto.channelId ?? null,
        mediaPartnerId: dto.mediaPartnerId ?? null,
        campaignAssetId: dto.campaignAssetId ?? null,
        destinationUrl: dto.destinationUrl.trim(),
        status: "ACTIVE",
        utmSource: dto.utmSource ?? null,
        utmMedium: dto.utmMedium ?? null,
        utmCampaign: dto.utmCampaign ?? null,
        utmContent: dto.utmContent ?? null,
        createdById: actorId,
        updatedById: actorId,
      },
    });

    await this.audit.write({
      userId: actorId,
      action: "TRACKING_LINK_CREATED",
      resource: "tracking_link",
      resourceId: created.id,
      metadata: { slug: created.slug },
      ip,
    });

    return this.toLink(created, publicAppUrl);
  }

  async updateLinkStatus(
    id: string,
    dto: UpdateLinkStatusDto,
    actorId: string,
    publicAppUrl: string,
    ip?: string | null,
  ): Promise<TrackingLinkRecord> {
    const updated = await this.prisma.trackingLink.update({
      where: { id },
      data: { status: dto.status, updatedById: actorId },
    });
    await this.audit.write({
      userId: actorId,
      action: dto.status === "ACTIVE" ? "TRACKING_LINK_ACTIVATED" : "TRACKING_LINK_DEACTIVATED",
      resource: "tracking_link",
      resourceId: id,
      ip,
    });
    return this.toLink(updated, publicAppUrl);
  }

  async linkStats(linkId: string): Promise<TrackingLinkStats> {
    const link = await this.prisma.trackingLink.findUnique({ where: { id: linkId } });
    if (!link) throw new NotFoundException("Tracking link not found");

    const sessions = await this.prisma.attributionSession.findMany({
      where: { trackingLinkId: linkId },
      select: { id: true, sessionToken: true },
    });
    const sessionIds = sessions.map((s) => s.id);

    const [uniqueVisitors, registrationStarts, registrations, watchClicks, shareActions] =
      await Promise.all([
        this.prisma.trackingLinkVisit
          .groupBy({
            by: ["sessionToken"],
            where: { trackingLinkId: linkId, sessionToken: { not: null } },
          })
          .then((g) => g.length),
        sessionIds.length
          ? this.prisma.attributionEvent.count({
              where: { sessionId: { in: sessionIds }, eventType: "registration_start" },
            })
          : Promise.resolve(0),
        this.prisma.registration.count({ where: { trackingLinkId: linkId } }),
        sessionIds.length
          ? this.prisma.attributionEvent.count({
              where: { sessionId: { in: sessionIds }, eventType: "watch_click" },
            })
          : Promise.resolve(0),
        sessionIds.length
          ? this.prisma.attributionEvent.count({
              where: {
                sessionId: { in: sessionIds },
                eventType: { in: ["whatsapp_share", "native_share", "copy_link"] },
              },
            })
          : Promise.resolve(0),
      ]);

    return {
      visits: link.visitCount,
      uniqueVisitors,
      registrationStarts,
      registrations,
      watchClicks,
      shareActions,
    };
  }

  async listQr(publicAppUrl: string): Promise<QrCodeRecord[]> {
    const rows = await this.prisma.qrCode.findMany({
      include: { trackingLink: true },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      trackingLinkId: r.trackingLinkId,
      status: r.status,
      scanCount: r.scanCount,
      publicGoUrl: buildPublicGoUrl(publicAppUrl, r.trackingLink.slug),
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async createQr(
    dto: CreateQrDto,
    actorId: string,
    publicAppUrl: string,
    ip?: string | null,
  ): Promise<QrCodeRecord> {
    const link = await this.prisma.trackingLink.findUnique({ where: { id: dto.trackingLinkId } });
    if (!link) throw new NotFoundException("Tracking link not found");

    const created = await this.prisma.qrCode.create({
      data: {
        name: dto.name.trim(),
        trackingLinkId: dto.trackingLinkId,
        status: "ACTIVE",
        createdById: actorId,
        updatedById: actorId,
      },
    });

    await this.audit.write({
      userId: actorId,
      action: "QR_CODE_CREATED",
      resource: "qr_code",
      resourceId: created.id,
      ip,
    });

    return {
      id: created.id,
      name: created.name,
      trackingLinkId: created.trackingLinkId,
      status: created.status,
      scanCount: created.scanCount,
      publicGoUrl: buildPublicGoUrl(publicAppUrl, link.slug),
      createdAt: created.createdAt.toISOString(),
    };
  }

  async deactivateQr(
    id: string,
    actorId: string,
    publicAppUrl: string,
    ip?: string | null,
  ): Promise<QrCodeRecord> {
    const updated = await this.prisma.qrCode.update({
      where: { id },
      data: { status: "INACTIVE", updatedById: actorId },
      include: { trackingLink: true },
    });
    await this.audit.write({
      userId: actorId,
      action: "QR_CODE_DEACTIVATED",
      resource: "qr_code",
      resourceId: id,
      ip,
    });
    return {
      id: updated.id,
      name: updated.name,
      trackingLinkId: updated.trackingLinkId,
      status: updated.status,
      scanCount: updated.scanCount,
      publicGoUrl: buildPublicGoUrl(publicAppUrl, updated.trackingLink.slug),
      createdAt: updated.createdAt.toISOString(),
    };
  }

  async getQrPngBuffer(qrId: string, publicAppUrl: string): Promise<Buffer> {
    const qr = await this.prisma.qrCode.findUnique({
      where: { id: qrId },
      include: { trackingLink: true },
    });
    if (!qr || qr.status !== "ACTIVE") {
      throw new NotFoundException("QR code not found");
    }
    const url = buildPublicGoUrl(publicAppUrl, qr.trackingLink.slug);
    const QRCode = await import("qrcode");
    return QRCode.toBuffer(url, { type: "png", margin: 1, width: 512 });
  }

  private toCampaign(row: {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    status: string;
    startsAt: Date | null;
    endsAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }): MarketingCampaignRecord {
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      status: row.status as MarketingCampaignRecord["status"],
      startsAt: row.startsAt?.toISOString() ?? null,
      endsAt: row.endsAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private toLink(
    row: {
      id: string;
      slug: string;
      marketingCampaignId: string;
      destinationUrl: string;
      status: string;
      visitCount: number;
      sourceId: string | null;
      channelId: string | null;
      mediaPartnerId: string | null;
      campaignAssetId: string | null;
      createdAt: Date;
    },
    _publicAppUrl: string,
  ): TrackingLinkRecord {
    return {
      id: row.id,
      slug: row.slug,
      publicPath: `/go/${row.slug}`,
      marketingCampaignId: row.marketingCampaignId,
      destinationUrl: row.destinationUrl,
      status: row.status as TrackingLinkRecord["status"],
      visitCount: row.visitCount,
      sourceId: row.sourceId,
      channelId: row.channelId,
      mediaPartnerId: row.mediaPartnerId,
      campaignAssetId: row.campaignAssetId,
      createdAt: row.createdAt.toISOString(),
    };
  }

  private async uniqueCampaignSlug(base: string): Promise<string> {
    let slug = base || "campaign";
    for (let i = 0; i < 5; i++) {
      const exists = await this.prisma.marketingCampaign.findUnique({ where: { slug } });
      if (!exists) return slug;
      slug = `${base}-${randomBytes(2).toString("hex")}`;
    }
    throw new ConflictException("Could not allocate campaign slug");
  }

  private async uniqueLinkSlug(base: string): Promise<string> {
    let slug = base.startsWith("ga-") ? base : `ga-${base}`;
    for (let i = 0; i < 8; i++) {
      const exists = await this.prisma.trackingLink.findUnique({ where: { slug } });
      if (!exists) return slug;
      slug = `ga-${base}-${randomBytes(2).toString("hex")}`;
    }
    throw new ConflictException("Could not allocate link slug");
  }
}
