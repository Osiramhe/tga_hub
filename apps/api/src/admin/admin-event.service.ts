import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { CampaignConfig } from "@gah/types";

import { AuditService } from "../audit/audit.service";
import { mapEventToCampaignConfig } from "../public/map-campaign-config";
import { PrismaService } from "../prisma/prisma.service";
import { RealtimeService } from "../realtime/realtime.service";

import type { UpdateEventDto } from "./dto/update-event.dto";

@Injectable()
export class AdminEventService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(RealtimeService) private readonly realtime: RealtimeService,
  ) {}

  async getEvent(slug: string): Promise<CampaignConfig> {
    const event = await this.loadEvent(slug);
    return mapEventToCampaignConfig(event);
  }

  async updateEvent(
    slug: string,
    dto: UpdateEventDto,
    actor: { id: string },
    ipHash?: string | null,
  ): Promise<CampaignConfig> {
    const existing = await this.prisma.event.findUnique({ where: { slug } });
    if (!existing) {
      throw new NotFoundException(`Event "${slug}" not found`);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.event.update({
        where: { slug },
        data: {
          eventState: dto.eventState,
          theme: dto.theme,
          title: dto.title,
          tagline: dto.tagline,
          scripture: dto.scripture,
          registerUrl: dto.registerUrl,
          registrationMode: dto.registrationMode,
          registrationActive: dto.registrationActive,
          registrationProvider: dto.registrationProvider,
          registrationTrackingEnabled: dto.registrationTrackingEnabled,
          registrationSuccessRedirectUrl: dto.registrationSuccessRedirectUrl,
          registrationFormConfig: dto.registrationFormConfig ?? undefined,
          watchUrl: dto.watchUrl,
          streamUrl: dto.streamUrl,
          watchTitle: dto.watchTitle,
          watchDescription: dto.watchDescription,
          whyTitle: dto.whyTitle,
          whyBody: dto.whyBody ?? undefined,
        },
      });
    });

    await this.audit.write({
      userId: actor.id,
      action: dto.eventState ? "EVENT_STATE_CHANGED" : "EVENT_UPDATED",
      resource: "event",
      resourceId: existing.id,
      metadata: dto as Record<string, unknown>,
      ip: ipHash ?? undefined,
    });

    if (dto.eventState && dto.eventState !== existing.eventState) {
      await this.realtime.publish({
        type: "event_state_changed",
        eventSlug: slug,
        timestamp: new Date().toISOString(),
        payload: { from: existing.eventState, to: dto.eventState },
      });
    }

    const event = await this.loadEvent(slug);
    return mapEventToCampaignConfig(event);
  }

  private async loadEvent(slug: string) {
    const event = await this.prisma.event.findFirst({
      where: { slug },
      include: {
        guests: { orderBy: { sortOrder: "asc" } },
        programmeItems: { orderBy: { sortOrder: "asc" } },
        faqs: { orderBy: { sortOrder: "asc" } },
        liveUpdates: { orderBy: [{ priority: "desc" }, { publishedAt: "desc" }] },
        logistics: true,
      },
    });

    if (!event) {
      throw new NotFoundException(`Event "${slug}" not found`);
    }

    return event;
  }
}
