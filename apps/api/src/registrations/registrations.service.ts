import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import type { RegistrationSubmitResult } from "@gah/types";

import { InvitesService } from "../invites/invites.service";
import { PrismaService } from "../prisma/prisma.service";

import type { SubmitRegistrationDto } from "./dto/submit-registration.dto";
import { isPlausiblePhone, normalizePhone } from "./phone-normalize";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 8;

@Injectable()
export class RegistrationsService {
  private readonly hits = new Map<string, number[]>();

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(InvitesService) private readonly invitesService: InvitesService,
  ) {}

  async submit(dto: SubmitRegistrationDto, ipKey: string): Promise<RegistrationSubmitResult> {
    this.assertRateLimit(ipKey);

    const event = await this.prisma.event.findFirst({
      where: { slug: dto.eventSlug, isPublished: true },
      select: { id: true, registrationActive: true, registrationMode: true },
    });

    if (!event) {
      throw new NotFoundException("Event not found");
    }

    if (!event.registrationActive || event.registrationMode !== "HUB") {
      throw new BadRequestException("Hub registration is not active for this event");
    }

    const phoneNormalized = normalizePhone(dto.phoneCountryCode, dto.phoneNational);
    if (!isPlausiblePhone(phoneNormalized)) {
      throw new BadRequestException("Enter a valid phone number");
    }

    const existing = await this.prisma.registration.findUnique({
      where: {
        eventId_phoneNormalized: {
          eventId: event.id,
          phoneNormalized,
        },
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException("It looks like you may already be registered.");
    }

    const displayPhone = `${dto.phoneCountryCode.trim()} ${dto.phoneNational.trim()}`.trim();

    const inviteCode = dto.inviteCode?.trim() || null;
    const referrerId = dto.referrerId?.trim() || null;
    const trackingLinkId = dto.trackingLinkId?.trim() || null;

    const created = await this.prisma.registration.create({
      data: {
        eventId: event.id,
        fullName: dto.fullName.trim(),
        attendanceMode: dto.attendanceMode,
        inviteCode,
        referrerId,
        trackingLinkId,
        phone: displayPhone,
        phoneNormalized,
        email: dto.email?.trim() || null,
        state: dto.state?.trim() || null,
        city: dto.city?.trim() || null,
        selfReportedSource: dto.selfReportedSource?.trim() || null,
        visitorId: dto.visitorId ?? null,
        sessionId: dto.sessionId ?? null,
        source: dto.source ?? dto.utmSource ?? null,
        channel: dto.channel ?? dto.utmMedium ?? null,
        campaignId: dto.campaignId ?? null,
        mediaPartnerId: dto.mediaPartnerId ?? null,
        campaignAssetId: dto.campaignAssetId ?? dto.utmContent ?? null,
        utmSource: dto.utmSource ?? null,
        utmMedium: dto.utmMedium ?? null,
        utmCampaign: dto.utmCampaign ?? null,
        utmContent: dto.utmContent ?? null,
        utmTerm: dto.utmTerm ?? null,
        status: "confirmed",
      },
      select: { id: true },
    });

    if (inviteCode) {
      try {
        await this.invitesService.trackConverted({
          inviteId: inviteCode,
          metadata: {
            registrationId: created.id,
            referrerId,
            attendanceMode: dto.attendanceMode,
            action: "register",
          },
        });
      } catch {
        // Registration stands even if invite conversion tracking fails.
      }
    }

    return { status: "created", registrationId: created.id };
  }

  private assertRateLimit(ipKey: string): void {
    const now = Date.now();
    const windowStart = now - RATE_WINDOW_MS;
    const prev = this.hits.get(ipKey) ?? [];
    const recent = prev.filter((t) => t >= windowStart);
    if (recent.length >= RATE_MAX) {
      throw new HttpException(
        "Too many registration attempts. Please wait a moment.",
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    recent.push(now);
    this.hits.set(ipKey, recent);
  }
}
