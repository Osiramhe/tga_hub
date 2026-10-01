import { Inject, Injectable, NotFoundException } from "@nestjs/common";

import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { RealtimeService } from "../realtime/realtime.service";

import { resolveEventId } from "./admin-event-resolver";
import type { UpdateLogisticsDto, UpsertFaqDto } from "./dto/logistics.dto";

export type LogisticsAdminDto = {
  venueName: string;
  venueAddress: string;
  venueCity: string;
  venueCountry: string;
  directionsUrl: string | null;
  mapEmbedUrl: string | null;
  parkingInformation: string | null;
  entranceInformation: string | null;
  transportInformation: string | null;
  arrivalInformation: string | null;
  additionalInformation: string | null;
  faqs: {
    id: string;
    question: string;
    answer: string;
    visibility: string;
    sortOrder: number;
  }[];
};

@Injectable()
export class AdminLogisticsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(RealtimeService) private readonly realtime: RealtimeService,
  ) {}

  async get(slug: string): Promise<LogisticsAdminDto> {
    const event = await this.prisma.event.findUnique({
      where: { slug },
      include: {
        logistics: true,
        faqs: { where: { visibility: { not: "ARCHIVED" } }, orderBy: { sortOrder: "asc" } },
      },
    });
    if (!event) {
      throw new NotFoundException(`Event "${slug}" not found`);
    }

    return {
      venueName: event.venueName,
      venueAddress: event.venueAddress,
      venueCity: event.venueCity,
      venueCountry: event.venueCountry,
      directionsUrl: event.directionsUrl,
      mapEmbedUrl: event.mapEmbedUrl,
      parkingInformation: event.logistics?.parkingInformation ?? null,
      entranceInformation: event.logistics?.entranceInformation ?? null,
      transportInformation: event.logistics?.transportInformation ?? null,
      arrivalInformation: event.logistics?.arrivalInformation ?? null,
      additionalInformation: event.logistics?.additionalInformation ?? null,
      faqs: event.faqs.map((faq) => ({
        id: faq.id,
        question: faq.question,
        answer: faq.answer,
        visibility: faq.visibility,
        sortOrder: faq.sortOrder,
      })),
    };
  }

  async update(
    slug: string,
    dto: UpdateLogisticsDto,
    actorId: string,
    ip?: string | null,
  ): Promise<LogisticsAdminDto> {
    const event = await resolveEventId(this.prisma, slug);

    await this.prisma.$transaction(async (tx) => {
      await tx.event.update({
        where: { id: event.id },
        data: {
          venueName: dto.venueName,
          venueAddress: dto.venueAddress,
          venueCity: dto.venueCity,
          venueCountry: dto.venueCountry,
          directionsUrl: dto.directionsUrl,
          mapEmbedUrl: dto.mapEmbedUrl,
        },
      });

      await tx.eventLogistics.upsert({
        where: { eventId: event.id },
        create: {
          eventId: event.id,
          parkingInformation: dto.parkingInformation ?? null,
          entranceInformation: dto.entranceInformation ?? null,
          transportInformation: dto.transportInformation ?? null,
          arrivalInformation: dto.arrivalInformation ?? null,
          additionalInformation: dto.additionalInformation ?? null,
        },
        update: {
          parkingInformation: dto.parkingInformation,
          entranceInformation: dto.entranceInformation,
          transportInformation: dto.transportInformation,
          arrivalInformation: dto.arrivalInformation,
          additionalInformation: dto.additionalInformation,
        },
      });
    });

    await this.audit.write({
      userId: actorId,
      action: "LOGISTICS_UPDATED",
      resource: "event_logistics",
      resourceId: event.id,
      metadata: { eventSlug: slug },
      ip,
    });
    await this.realtime.publish({
      type: "logistics_changed",
      eventSlug: slug,
      timestamp: new Date().toISOString(),
    });

    return this.get(slug);
  }

  async upsertFaq(
    slug: string,
    dto: UpsertFaqDto,
    actorId: string,
    ip?: string | null,
  ): Promise<LogisticsAdminDto> {
    const event = await resolveEventId(this.prisma, slug);

    if (dto.id) {
      await this.prisma.faq.updateMany({
        where: { id: dto.id, eventId: event.id },
        data: {
          question: dto.question.trim(),
          answer: dto.answer.trim(),
          visibility: dto.visibility ?? "DRAFT",
          sortOrder: dto.sortOrder,
          updatedById: actorId,
        },
      });
    } else {
      const maxOrder = await this.prisma.faq.aggregate({
        where: { eventId: event.id },
        _max: { sortOrder: true },
      });
      await this.prisma.faq.create({
        data: {
          eventId: event.id,
          question: dto.question.trim(),
          answer: dto.answer.trim(),
          visibility: dto.visibility ?? "DRAFT",
          sortOrder: dto.sortOrder ?? (maxOrder._max.sortOrder ?? 0) + 1,
          createdById: actorId,
          updatedById: actorId,
        },
      });
    }

    await this.audit.write({
      userId: actorId,
      action: dto.id ? "FAQ_UPDATED" : "FAQ_CREATED",
      resource: "faq",
      resourceId: dto.id ?? event.id,
      ip,
    });
    await this.realtime.publish({
      type: "logistics_changed",
      eventSlug: slug,
      timestamp: new Date().toISOString(),
    });

    return this.get(slug);
  }

  async archiveFaq(
    slug: string,
    faqId: string,
    actorId: string,
    ip?: string | null,
  ): Promise<void> {
    const event = await resolveEventId(this.prisma, slug);
    await this.prisma.faq.updateMany({
      where: { id: faqId, eventId: event.id },
      data: { visibility: "ARCHIVED", updatedById: actorId },
    });
    await this.audit.write({
      userId: actorId,
      action: "FAQ_ARCHIVED",
      resource: "faq",
      resourceId: faqId,
      ip,
    });
    await this.realtime.publish({
      type: "logistics_changed",
      eventSlug: slug,
      timestamp: new Date().toISOString(),
    });
  }
}
