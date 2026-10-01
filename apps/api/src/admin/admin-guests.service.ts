import { Inject, Injectable, NotFoundException } from "@nestjs/common";

import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { RealtimeService } from "../realtime/realtime.service";

import { resolveEventId } from "./admin-event-resolver";
import type { CreateGuestDto, ReorderGuestsDto, UpdateGuestDto } from "./dto/guest.dto";

export type GuestAdminDto = {
  id: string;
  name: string;
  title: string | null;
  role: string | null;
  bio: string | null;
  imageUrl: string | null;
  isFeatured: boolean;
  visibility: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

@Injectable()
export class AdminGuestsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(RealtimeService) private readonly realtime: RealtimeService,
  ) {}

  async list(slug: string): Promise<GuestAdminDto[]> {
    const event = await resolveEventId(this.prisma, slug);
    const rows = await this.prisma.guest.findMany({
      where: { eventId: event.id, visibility: { not: "ARCHIVED" } },
      orderBy: { sortOrder: "asc" },
    });
    return rows.map((row) => this.toDto(row));
  }

  async create(
    slug: string,
    dto: CreateGuestDto,
    actorId: string,
    ip?: string | null,
  ): Promise<GuestAdminDto> {
    const event = await resolveEventId(this.prisma, slug);
    const maxOrder = await this.prisma.guest.aggregate({
      where: { eventId: event.id },
      _max: { sortOrder: true },
    });

    const created = await this.prisma.guest.create({
      data: {
        eventId: event.id,
        name: dto.name.trim(),
        title: dto.title?.trim() || null,
        role: dto.role?.trim() || null,
        bio: dto.bio?.trim() || null,
        imageUrl: dto.imageUrl?.trim() || null,
        isFeatured: dto.isFeatured ?? false,
        visibility: dto.visibility ?? "DRAFT",
        sortOrder: dto.sortOrder ?? (maxOrder._max.sortOrder ?? 0) + 1,
        createdById: actorId,
        updatedById: actorId,
      },
    });

    await this.audit.write({
      userId: actorId,
      action: "GUEST_CREATED",
      resource: "guest",
      resourceId: created.id,
      metadata: { eventSlug: slug, name: created.name },
      ip,
    });
    await this.realtime.publish({
      type: "guests_changed",
      eventSlug: slug,
      timestamp: new Date().toISOString(),
    });

    return this.toDto(created);
  }

  async update(
    slug: string,
    id: string,
    dto: UpdateGuestDto,
    actorId: string,
    ip?: string | null,
  ): Promise<GuestAdminDto> {
    const event = await resolveEventId(this.prisma, slug);
    const existing = await this.prisma.guest.findFirst({ where: { id, eventId: event.id } });
    if (!existing) {
      throw new NotFoundException("Guest not found");
    }

    const updated = await this.prisma.guest.update({
      where: { id },
      data: {
        name: dto.name?.trim(),
        title: dto.title !== undefined ? dto.title?.trim() || null : undefined,
        role: dto.role !== undefined ? dto.role?.trim() || null : undefined,
        bio: dto.bio !== undefined ? dto.bio?.trim() || null : undefined,
        imageUrl: dto.imageUrl !== undefined ? dto.imageUrl?.trim() || null : undefined,
        isFeatured: dto.isFeatured,
        visibility: dto.visibility,
        sortOrder: dto.sortOrder,
        updatedById: actorId,
      },
    });

    const action =
      dto.visibility === "PUBLISHED" && existing.visibility !== "PUBLISHED"
        ? "GUEST_PUBLISHED"
        : dto.visibility === "DRAFT" && existing.visibility === "PUBLISHED"
          ? "GUEST_UNPUBLISHED"
          : "GUEST_UPDATED";

    await this.audit.write({
      userId: actorId,
      action,
      resource: "guest",
      resourceId: id,
      ip,
    });
    await this.realtime.publish({
      type: "guests_changed",
      eventSlug: slug,
      timestamp: new Date().toISOString(),
    });

    return this.toDto(updated);
  }

  async reorder(
    slug: string,
    dto: ReorderGuestsDto,
    actorId: string,
    ip?: string | null,
  ): Promise<GuestAdminDto[]> {
    const event = await resolveEventId(this.prisma, slug);
    await this.prisma.$transaction(
      dto.items.map((item) =>
        this.prisma.guest.updateMany({
          where: { id: item.id, eventId: event.id },
          data: { sortOrder: item.sortOrder, updatedById: actorId },
        }),
      ),
    );

    await this.audit.write({
      userId: actorId,
      action: "GUEST_REORDERED",
      resource: "guest",
      resourceId: event.id,
      ip,
    });

    return this.list(slug);
  }

  async archive(slug: string, id: string, actorId: string, ip?: string | null): Promise<void> {
    const event = await resolveEventId(this.prisma, slug);
    const existing = await this.prisma.guest.findFirst({ where: { id, eventId: event.id } });
    if (!existing) {
      throw new NotFoundException("Guest not found");
    }

    await this.prisma.guest.update({
      where: { id },
      data: { visibility: "ARCHIVED", updatedById: actorId },
    });

    await this.audit.write({
      userId: actorId,
      action: "GUEST_ARCHIVED",
      resource: "guest",
      resourceId: id,
      ip,
    });
    await this.realtime.publish({
      type: "guests_changed",
      eventSlug: slug,
      timestamp: new Date().toISOString(),
    });
  }

  private toDto(row: {
    id: string;
    name: string;
    title: string | null;
    role: string | null;
    bio: string | null;
    imageUrl: string | null;
    isFeatured: boolean;
    visibility: string;
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
  }): GuestAdminDto {
    return {
      id: row.id,
      name: row.name,
      title: row.title,
      role: row.role,
      bio: row.bio,
      imageUrl: row.imageUrl,
      isFeatured: row.isFeatured,
      visibility: row.visibility,
      sortOrder: row.sortOrder,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
