import { Inject, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import type { InviteRecord } from "@gah/types";
import { type Prisma } from "@prisma/client";
import { randomBytes } from "node:crypto";

import { PrismaService } from "../prisma/prisma.service";

import { INVITE_EVENT_TYPES, type InviteEventType } from "./invites.constants";
import { type CreateInviteDto } from "./dto/create-invite.dto";
import { type TrackInviteDto } from "./dto/track-invite.dto";

@Injectable()
export class InvitesService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  private generateInviteCode(): string {
    return randomBytes(5).toString("hex").toUpperCase();
  }

  private toDto(
    invite: {
      id: string;
      inviteCode: string;
      referrerId: string;
      referrerName: string | null;
      campaign: string;
      source: string;
      landingPath: string;
      openCount: number;
      openedAt: Date | null;
      convertedAt: Date | null;
      createdAt: Date;
    },
    inviteUrl: string,
  ): InviteRecord {
    return {
      id: invite.id,
      inviteId: invite.inviteCode,
      referrerId: invite.referrerId,
      campaign: invite.campaign,
      source: invite.source,
      inviteUrl,
      referrerName: invite.referrerName,
      landingPath: invite.landingPath,
      openCount: invite.openCount,
      openedAt: invite.openedAt?.toISOString() ?? null,
      convertedAt: invite.convertedAt?.toISOString() ?? null,
      createdAt: invite.createdAt.toISOString(),
    };
  }

  private buildInviteUrl(
    baseUrl: string,
    invite: {
      inviteCode: string;
      referrerId: string;
      campaign: string;
      source: string;
      landingPath: string;
    },
  ): string {
    const parsed = new URL(invite.landingPath || "/", baseUrl);
    parsed.searchParams.set("referrer", invite.referrerId);
    parsed.searchParams.set("campaign", invite.campaign);
    parsed.searchParams.set("source", invite.source);
    parsed.searchParams.set("invite_id", invite.inviteCode);
    return parsed.toString();
  }

  private async recordEvent(
    inviteDbId: string,
    eventType: InviteEventType,
    pagePath?: string,
    metadata?: Record<string, unknown>,
  ): Promise<string> {
    const event = await this.prisma.inviteEvent.create({
      data: {
        inviteId: inviteDbId,
        eventType,
        pagePath: pagePath ?? null,
        metadata: metadata ? (metadata as Prisma.InputJsonValue) : undefined,
      },
    });
    return event.id;
  }

  async createInvite(dto: CreateInviteDto, appBaseUrl: string): Promise<InviteRecord> {
    let inviteCode = this.generateInviteCode();
    let attempts = 0;

    while (attempts < 5) {
      const existing = await this.prisma.invite.findUnique({ where: { inviteCode } });
      if (!existing) break;
      inviteCode = this.generateInviteCode();
      attempts += 1;
    }

    const invite = await this.prisma.invite.create({
      data: {
        inviteCode,
        referrerId: dto.referrerId,
        referrerName: dto.referrerName ?? null,
        campaign: dto.campaign,
        source: dto.source ?? "direct",
        landingPath: dto.landingPath ?? "/",
      },
    });

    const inviteUrl = this.buildInviteUrl(appBaseUrl, invite);
    await this.recordEvent(invite.id, "invite_created", dto.landingPath ?? "/", {
      referrerId: dto.referrerId,
      campaign: dto.campaign,
      source: dto.source ?? "direct",
    });

    return this.toDto(invite, inviteUrl);
  }

  async trackOpened(dto: TrackInviteDto): Promise<{ tracked: true; eventId: string }> {
    return this.trackLifecycleEvent(dto, "invite_opened", (invite) => ({
      openCount: invite.openCount + 1,
      openedAt: invite.openedAt ?? new Date(),
    }));
  }

  async trackConverted(dto: TrackInviteDto): Promise<{ tracked: true; eventId: string }> {
    return this.trackLifecycleEvent(dto, "invite_converted", () => ({
      convertedAt: new Date(),
    }));
  }

  private async trackLifecycleEvent(
    dto: TrackInviteDto,
    eventType: InviteEventType,
    updateData: (invite: {
      openCount: number;
      openedAt: Date | null;
      convertedAt: Date | null;
    }) => object,
  ): Promise<{ tracked: true; eventId: string }> {
    if (!INVITE_EVENT_TYPES.includes(eventType)) {
      throw new UnauthorizedException("Invalid invite event type");
    }

    const invite = await this.prisma.invite.findUnique({
      where: { inviteCode: dto.inviteId },
    });

    if (!invite) {
      throw new NotFoundException("Invite not found");
    }

    await this.prisma.invite.update({
      where: { id: invite.id },
      data: updateData(invite),
    });

    const eventId = await this.recordEvent(invite.id, eventType, dto.pagePath, dto.metadata);
    return { tracked: true, eventId };
  }
}
