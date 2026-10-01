import { Inject, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import type { CampaignAttribution } from "@gah/types";
import { type Prisma } from "@prisma/client";
import { randomBytes } from "node:crypto";

import { PrismaService } from "../prisma/prisma.service";

import { ATTRIBUTION_EVENT_TYPES, ATTRIBUTION_SESSION_TTL_DAYS } from "./attribution.constants";
import type { CaptureSessionDto } from "./dto/capture-session.dto";
import type { TrackEventDto } from "./dto/track-event.dto";

@Injectable()
export class AttributionService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  private expiryDate(): Date {
    const expires = new Date();
    expires.setDate(expires.getDate() + ATTRIBUTION_SESSION_TTL_DAYS);
    return expires;
  }

  private generateToken(): string {
    return randomBytes(32).toString("hex");
  }

  private toDto(session: {
    sessionToken: string;
    utmSource: string | null;
    utmMedium: string | null;
    utmCampaign: string | null;
    utmContent: string | null;
    utmTerm: string | null;
    campaignId: string | null;
    qrId: string | null;
    trackingLinkId?: string | null;
    sourceId?: string | null;
    channelId?: string | null;
    mediaPartnerId?: string | null;
    campaignAssetId?: string | null;
    createdAt: Date;
    expiresAt: Date;
  }): CampaignAttribution {
    return {
      sessionId: session.sessionToken,
      utmSource: session.utmSource,
      utmMedium: session.utmMedium,
      utmCampaign: session.utmCampaign,
      utmContent: session.utmContent,
      utmTerm: session.utmTerm,
      campaignId: session.campaignId,
      qrId: session.qrId,
      trackingLinkId: session.trackingLinkId ?? null,
      sourceId: session.sourceId ?? null,
      channelId: session.channelId ?? null,
      mediaPartnerId: session.mediaPartnerId ?? null,
      campaignAssetId: session.campaignAssetId ?? null,
      capturedAt: session.createdAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
    };
  }

  private hasStrongAttribution(session: {
    utmSource: string | null;
    campaignId: string | null;
    qrId: string | null;
    trackingLinkId: string | null;
  }): boolean {
    return Boolean(
      session.trackingLinkId || session.campaignId || session.utmSource || session.qrId,
    );
  }

  private attributionPatchFromDto(dto: CaptureSessionDto): Partial<{
    utmSource: string | null;
    utmMedium: string | null;
    utmCampaign: string | null;
    utmContent: string | null;
    utmTerm: string | null;
    campaignId: string | null;
    qrId: string | null;
    trackingLinkId: string | null;
    sourceId: string | null;
    channelId: string | null;
    mediaPartnerId: string | null;
    campaignAssetId: string | null;
  }> {
    return {
      utmSource: dto.utmSource ?? null,
      utmMedium: dto.utmMedium ?? null,
      utmCampaign: dto.utmCampaign ?? null,
      utmContent: dto.utmContent ?? null,
      utmTerm: dto.utmTerm ?? null,
      campaignId: dto.campaignId ?? null,
      qrId: dto.qrId ?? null,
      trackingLinkId: dto.trackingLinkId ?? null,
      sourceId: dto.sourceId ?? null,
      channelId: dto.channelId ?? null,
      mediaPartnerId: dto.mediaPartnerId ?? null,
      campaignAssetId: dto.campaignAssetId ?? null,
    };
  }

  async captureFromTrackingLink(
    dto: CaptureSessionDto & { marketingCampaignId: string },
  ): Promise<CampaignAttribution> {
    const captureDto: CaptureSessionDto = {
      ...dto,
      campaignId: dto.marketingCampaignId,
    };
    return this.captureSession(captureDto);
  }

  private hasAttributionParams(dto: CaptureSessionDto): boolean {
    return Boolean(
      dto.utmSource ||
      dto.utmMedium ||
      dto.utmCampaign ||
      dto.utmContent ||
      dto.utmTerm ||
      dto.campaignId ||
      dto.qrId ||
      dto.trackingLinkId ||
      dto.sourceId ||
      dto.channelId ||
      dto.mediaPartnerId ||
      dto.campaignAssetId,
    );
  }

  async captureSession(dto: CaptureSessionDto): Promise<CampaignAttribution> {
    const now = new Date();
    const expiresAt = this.expiryDate();

    if (dto.sessionToken) {
      const existing = await this.prisma.attributionSession.findUnique({
        where: { sessionToken: dto.sessionToken },
      });

      if (existing && existing.expiresAt > now) {
        const applyAttribution =
          this.hasAttributionParams(dto) && !this.hasStrongAttribution(existing);

        const updated = await this.prisma.attributionSession.update({
          where: { id: existing.id },
          data: {
            lastSeenAt: now,
            expiresAt,
            landingPath: dto.landingPath ?? existing.landingPath,
            userAgent: dto.userAgent ?? existing.userAgent,
            ...(applyAttribution ? this.attributionPatchFromDto(dto) : {}),
          },
        });

        return this.toDto(updated);
      }
    }

    const created = await this.prisma.attributionSession.create({
      data: {
        sessionToken: dto.sessionToken ?? this.generateToken(),
        ...this.attributionPatchFromDto(dto),
        landingPath: dto.landingPath ?? null,
        userAgent: dto.userAgent ?? null,
        expiresAt,
      },
    });

    return this.toDto(created);
  }

  async getSession(sessionToken: string): Promise<CampaignAttribution> {
    const session = await this.prisma.attributionSession.findUnique({
      where: { sessionToken },
    });

    if (!session || session.expiresAt <= new Date()) {
      throw new NotFoundException("Attribution session not found or expired");
    }

    await this.prisma.attributionSession.update({
      where: { id: session.id },
      data: { lastSeenAt: new Date() },
    });

    return this.toDto(session);
  }

  async trackEvent(dto: TrackEventDto): Promise<{ tracked: true; eventId: string }> {
    if (!ATTRIBUTION_EVENT_TYPES.includes(dto.eventType)) {
      throw new UnauthorizedException("Invalid event type");
    }

    const session = await this.prisma.attributionSession.findUnique({
      where: { sessionToken: dto.sessionToken },
    });

    if (!session || session.expiresAt <= new Date()) {
      throw new UnauthorizedException("Invalid or expired attribution session");
    }

    const event = await this.prisma.attributionEvent.create({
      data: {
        sessionId: session.id,
        eventType: dto.eventType,
        pagePath: dto.pagePath ?? null,
        metadata: dto.metadata ? (dto.metadata as Prisma.InputJsonValue) : undefined,
      },
    });

    await this.prisma.attributionSession.update({
      where: { id: session.id },
      data: { lastSeenAt: new Date() },
    });

    return { tracked: true, eventId: event.id };
  }
}
