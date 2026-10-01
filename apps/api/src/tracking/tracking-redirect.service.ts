import {
  GoneException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { createHash } from "node:crypto";

import { AttributionService } from "../attribution/attribution.service";
import { PrismaService } from "../prisma/prisma.service";

import { normalizeDestination } from "./redirect-url";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 120;

@Injectable()
export class TrackingRedirectService {
  private readonly hits = new Map<string, number[]>();

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AttributionService) private readonly attribution: AttributionService,
  ) {}

  private assertRateLimit(key: string): void {
    const now = Date.now();
    const windowStart = now - RATE_WINDOW_MS;
    const prev = this.hits.get(key) ?? [];
    const recent = prev.filter((t) => t >= windowStart);
    if (recent.length >= RATE_MAX) {
      throw new HttpException("Too many requests", HttpStatus.TOO_MANY_REQUESTS);
    }
    recent.push(now);
    this.hits.set(key, recent);
  }

  private hashIp(ip: string | null | undefined): string | null {
    if (!ip?.trim()) return null;
    return createHash("sha256").update(ip.trim()).digest("hex").slice(0, 32);
  }

  async resolveVisit(input: {
    slug: string;
    sessionToken?: string | null;
    qrId?: string | null;
    utmSource?: string | null;
    utmMedium?: string | null;
    utmCampaign?: string | null;
    utmContent?: string | null;
    utmTerm?: string | null;
    userAgent?: string | null;
    ip?: string | null;
    publicAppUrl: string;
  }): Promise<{ redirectUrl: string; sessionToken: string }> {
    this.assertRateLimit(`${input.slug}:${input.ip ?? "unknown"}`);

    const link = await this.prisma.trackingLink.findUnique({
      where: { slug: input.slug },
      include: {
        source: true,
        channel: true,
        marketingCampaign: true,
      },
    });

    if (!link) {
      throw new NotFoundException("Tracking link not found");
    }

    if (link.status !== "ACTIVE") {
      throw new GoneException("This tracking link is not active");
    }

    if (link.marketingCampaign.status !== "ACTIVE") {
      throw new GoneException("This campaign is not active");
    }

    const redirectUrl = normalizeDestination(link.destinationUrl, input.publicAppUrl);

    const session = await this.attribution.captureFromTrackingLink({
      sessionToken: input.sessionToken ?? undefined,
      trackingLinkId: link.id,
      marketingCampaignId: link.marketingCampaignId,
      sourceId: link.sourceId ?? undefined,
      channelId: link.channelId ?? undefined,
      mediaPartnerId: link.mediaPartnerId ?? undefined,
      campaignAssetId: link.campaignAssetId ?? undefined,
      qrId: input.qrId ?? undefined,
      utmSource: input.utmSource ?? link.utmSource ?? link.source?.code ?? undefined,
      utmMedium: input.utmMedium ?? link.utmMedium ?? link.channel?.code ?? undefined,
      utmCampaign:
        input.utmCampaign ?? link.utmCampaign ?? link.marketingCampaign.slug ?? undefined,
      utmContent: input.utmContent ?? link.utmContent ?? undefined,
      utmTerm: input.utmTerm ?? undefined,
      landingPath: `/go/${link.slug}`,
      userAgent: input.userAgent ?? undefined,
    });

    await this.prisma.$transaction(async (tx) => {
      await tx.trackingLink.update({
        where: { id: link.id },
        data: { visitCount: { increment: 1 } },
      });
      await tx.trackingLinkVisit.create({
        data: {
          trackingLinkId: link.id,
          sessionToken: session.sessionId,
          ipHash: this.hashIp(input.ip),
        },
      });
      if (input.qrId) {
        await tx.qrCode.updateMany({
          where: { id: input.qrId, status: "ACTIVE" },
          data: { scanCount: { increment: 1 } },
        });
      }
    });

    await this.attribution.trackEvent({
      sessionToken: session.sessionId,
      eventType: "trackable_link_open",
      pagePath: `/go/${link.slug}`,
      metadata: {
        trackingLinkId: link.id,
        slug: link.slug,
        qrId: input.qrId,
      },
    });

    return { redirectUrl, sessionToken: session.sessionId };
  }
}
