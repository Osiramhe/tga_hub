import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";

import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { RealtimeService } from "../realtime/realtime.service";

import { resolveEventId } from "./admin-event-resolver";
import type { CreateLiveUpdateDto, UpdateLiveUpdateDto } from "./dto/live-update.dto";

export type LiveUpdateAdminDto = {
  id: string;
  title: string;
  message: string;
  type: string;
  status: string;
  priority: number;
  publishedAt: string | null;
  publishedById: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
};

@Injectable()
export class AdminLiveUpdatesService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(RealtimeService) private readonly realtime: RealtimeService,
  ) {}

  async list(slug: string): Promise<LiveUpdateAdminDto[]> {
    const event = await resolveEventId(this.prisma, slug);
    const rows = await this.prisma.liveUpdate.findMany({
      where: { eventId: event.id, status: { not: "ARCHIVED" } },
      orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    });
    return rows.map((row) => this.toDto(row));
  }

  async createDraft(
    slug: string,
    dto: CreateLiveUpdateDto,
    actorId: string,
    ip?: string | null,
  ): Promise<LiveUpdateAdminDto> {
    const event = await resolveEventId(this.prisma, slug);
    const created = await this.prisma.liveUpdate.create({
      data: {
        eventId: event.id,
        title: dto.title.trim(),
        message: dto.message.trim(),
        type: dto.type ?? "ANNOUNCEMENT",
        priority: dto.priority ?? 0,
        status: "DRAFT",
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        createdById: actorId,
        updatedById: actorId,
      },
    });

    await this.audit.write({
      userId: actorId,
      action: "LIVE_UPDATE_CREATED",
      resource: "live_update",
      resourceId: created.id,
      metadata: { eventSlug: slug, status: "DRAFT" },
      ip,
    });

    return this.toDto(created);
  }

  async updateDraft(
    slug: string,
    id: string,
    dto: UpdateLiveUpdateDto,
    actorId: string,
    ip?: string | null,
  ): Promise<LiveUpdateAdminDto> {
    const event = await resolveEventId(this.prisma, slug);
    const existing = await this.prisma.liveUpdate.findFirst({
      where: { id, eventId: event.id },
    });
    if (!existing) {
      throw new NotFoundException("Live update not found");
    }
    if (existing.status === "PUBLISHED") {
      throw new BadRequestException(
        "Published updates cannot be edited. Archive and create a new draft.",
      );
    }

    const updated = await this.prisma.liveUpdate.update({
      where: { id },
      data: {
        title: dto.title?.trim(),
        message: dto.message?.trim(),
        type: dto.type,
        priority: dto.priority,
        expiresAt:
          dto.expiresAt !== undefined
            ? dto.expiresAt
              ? new Date(dto.expiresAt)
              : null
            : undefined,
        updatedById: actorId,
      },
    });

    await this.audit.write({
      userId: actorId,
      action: "LIVE_UPDATE_EDITED",
      resource: "live_update",
      resourceId: id,
      ip,
    });

    return this.toDto(updated);
  }

  async publish(
    slug: string,
    id: string,
    actorId: string,
    ip?: string | null,
  ): Promise<LiveUpdateAdminDto> {
    const event = await resolveEventId(this.prisma, slug);
    const existing = await this.prisma.liveUpdate.findFirst({
      where: { id, eventId: event.id },
    });
    if (!existing) {
      throw new NotFoundException("Live update not found");
    }

    if (existing.status === "PUBLISHED") {
      return this.toDto(existing);
    }

    const publishedAt = new Date();
    const updated = await this.prisma.liveUpdate.update({
      where: { id },
      data: {
        status: "PUBLISHED",
        publishedAt,
        publishedById: actorId,
        updatedById: actorId,
      },
    });

    await this.audit.write({
      userId: actorId,
      action: "LIVE_UPDATE_PUBLISHED",
      resource: "live_update",
      resourceId: id,
      metadata: {
        eventSlug: slug,
        type: updated.type,
        title: updated.title,
      },
      ip,
    });

    await this.realtime.publish({
      type: "live_update_published",
      eventSlug: slug,
      timestamp: publishedAt.toISOString(),
      payload: {
        id: updated.id,
        title: updated.title,
        type: updated.type,
      },
    });

    return this.toDto(updated);
  }

  async archive(
    slug: string,
    id: string,
    actorId: string,
    ip?: string | null,
  ): Promise<LiveUpdateAdminDto> {
    const event = await resolveEventId(this.prisma, slug);
    const existing = await this.prisma.liveUpdate.findFirst({
      where: { id, eventId: event.id },
    });
    if (!existing) {
      throw new NotFoundException("Live update not found");
    }

    const updated = await this.prisma.liveUpdate.update({
      where: { id },
      data: { status: "ARCHIVED", updatedById: actorId },
    });

    await this.audit.write({
      userId: actorId,
      action: "LIVE_UPDATE_ARCHIVED",
      resource: "live_update",
      resourceId: id,
      ip,
    });

    await this.realtime.publish({
      type: "live_update_archived",
      eventSlug: slug,
      timestamp: new Date().toISOString(),
      payload: { id },
    });

    return this.toDto(updated);
  }

  private toDto(row: {
    id: string;
    title: string;
    message: string;
    type: string;
    status: string;
    priority: number;
    publishedAt: Date | null;
    publishedById: string | null;
    expiresAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }): LiveUpdateAdminDto {
    return {
      id: row.id,
      title: row.title,
      message: row.message,
      type: row.type,
      status: row.status,
      priority: row.priority,
      publishedAt: row.publishedAt?.toISOString() ?? null,
      publishedById: row.publishedById,
      expiresAt: row.expiresAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
