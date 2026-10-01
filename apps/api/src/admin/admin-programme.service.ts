import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";

import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { RealtimeService } from "../realtime/realtime.service";

import { resolveEventId } from "./admin-event-resolver";
import type {
  CreateProgrammeItemDto,
  ReorderProgrammeDto,
  UpdateProgrammeItemDto,
} from "./dto/programme.dto";

export type ProgrammeItemDto = {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string | null;
  speaker: string | null;
  location: string | null;
  status: string;
  visibility: string;
  guestId: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

@Injectable()
export class AdminProgrammeService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(RealtimeService) private readonly realtime: RealtimeService,
  ) {}

  async list(slug: string): Promise<ProgrammeItemDto[]> {
    const event = await resolveEventId(this.prisma, slug);
    const rows = await this.prisma.programmeItem.findMany({
      where: { eventId: event.id },
      orderBy: [{ sortOrder: "asc" }, { startTime: "asc" }],
    });
    return rows.map((row) => this.toDto(row));
  }

  async create(
    slug: string,
    dto: CreateProgrammeItemDto,
    actorId: string,
    ip?: string | null,
  ): Promise<ProgrammeItemDto> {
    const event = await resolveEventId(this.prisma, slug);
    const maxOrder = await this.prisma.programmeItem.aggregate({
      where: { eventId: event.id },
      _max: { sortOrder: true },
    });

    const created = await this.prisma.programmeItem.create({
      data: {
        eventId: event.id,
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        startTime: new Date(dto.startTime),
        endTime: dto.endTime ? new Date(dto.endTime) : null,
        speaker: dto.speaker?.trim() || null,
        location: dto.location?.trim() || null,
        status: dto.status ?? "UPCOMING",
        visibility: dto.visibility ?? "DRAFT",
        guestId: dto.guestId ?? null,
        sortOrder: dto.sortOrder ?? (maxOrder._max.sortOrder ?? 0) + 1,
        createdById: actorId,
        updatedById: actorId,
      },
    });

    await this.audit.write({
      userId: actorId,
      action: "PROGRAMME_CREATED",
      resource: "programme_item",
      resourceId: created.id,
      metadata: { eventSlug: slug, title: created.title },
      ip,
    });
    await this.realtime.publish({
      type: "programme_changed",
      eventSlug: slug,
      timestamp: new Date().toISOString(),
      payload: { action: "created", id: created.id },
    });

    return this.toDto(created);
  }

  async update(
    slug: string,
    id: string,
    dto: UpdateProgrammeItemDto,
    actorId: string,
    ip?: string | null,
  ): Promise<ProgrammeItemDto> {
    const event = await resolveEventId(this.prisma, slug);
    const existing = await this.prisma.programmeItem.findFirst({
      where: { id, eventId: event.id },
    });
    if (!existing) {
      throw new NotFoundException("Programme item not found");
    }

    const updated = await this.prisma.programmeItem.update({
      where: { id },
      data: {
        title: dto.title?.trim(),
        description: dto.description !== undefined ? dto.description?.trim() || null : undefined,
        startTime: dto.startTime ? new Date(dto.startTime) : undefined,
        endTime:
          dto.endTime !== undefined ? (dto.endTime ? new Date(dto.endTime) : null) : undefined,
        speaker: dto.speaker !== undefined ? dto.speaker?.trim() || null : undefined,
        location: dto.location !== undefined ? dto.location?.trim() || null : undefined,
        status: dto.status,
        visibility: dto.visibility,
        guestId: dto.guestId !== undefined ? dto.guestId : undefined,
        sortOrder: dto.sortOrder,
        updatedById: actorId,
      },
    });

    const action =
      dto.visibility === "PUBLISHED" && existing.visibility !== "PUBLISHED"
        ? "PROGRAMME_PUBLISHED"
        : dto.visibility === "DRAFT" && existing.visibility === "PUBLISHED"
          ? "PROGRAMME_UNPUBLISHED"
          : "PROGRAMME_UPDATED";

    await this.audit.write({
      userId: actorId,
      action,
      resource: "programme_item",
      resourceId: id,
      metadata: { eventSlug: slug },
      ip,
    });
    await this.realtime.publish({
      type: "programme_changed",
      eventSlug: slug,
      timestamp: new Date().toISOString(),
      payload: { action: "updated", id },
    });

    return this.toDto(updated);
  }

  async reorder(
    slug: string,
    dto: ReorderProgrammeDto,
    actorId: string,
    ip?: string | null,
  ): Promise<ProgrammeItemDto[]> {
    const event = await resolveEventId(this.prisma, slug);
    if (!dto.items.length) {
      throw new BadRequestException("No items to reorder");
    }

    await this.prisma.$transaction(
      dto.items.map((item) =>
        this.prisma.programmeItem.updateMany({
          where: { id: item.id, eventId: event.id },
          data: { sortOrder: item.sortOrder, updatedById: actorId },
        }),
      ),
    );

    await this.audit.write({
      userId: actorId,
      action: "PROGRAMME_REORDERED",
      resource: "programme_item",
      resourceId: event.id,
      metadata: { count: dto.items.length },
      ip,
    });

    return this.list(slug);
  }

  async archive(slug: string, id: string, actorId: string, ip?: string | null): Promise<void> {
    const event = await resolveEventId(this.prisma, slug);
    const existing = await this.prisma.programmeItem.findFirst({
      where: { id, eventId: event.id },
    });
    if (!existing) {
      throw new NotFoundException("Programme item not found");
    }

    await this.prisma.programmeItem.update({
      where: { id },
      data: { visibility: "ARCHIVED", updatedById: actorId },
    });

    await this.audit.write({
      userId: actorId,
      action: "PROGRAMME_ARCHIVED",
      resource: "programme_item",
      resourceId: id,
      ip,
    });
    await this.realtime.publish({
      type: "programme_changed",
      eventSlug: slug,
      timestamp: new Date().toISOString(),
      payload: { action: "archived", id },
    });
  }

  private toDto(row: {
    id: string;
    title: string;
    description: string | null;
    startTime: Date;
    endTime: Date | null;
    speaker: string | null;
    location: string | null;
    status: string;
    visibility: string;
    guestId: string | null;
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
  }): ProgrammeItemDto {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      startTime: row.startTime.toISOString(),
      endTime: row.endTime?.toISOString() ?? null,
      speaker: row.speaker,
      location: row.location,
      status: row.status,
      visibility: row.visibility,
      guestId: row.guestId,
      sortOrder: row.sortOrder,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
