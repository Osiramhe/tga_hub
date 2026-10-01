import { Body, Controller, Inject, Post, Req } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { ApiResponse } from "@gah/types";
import type { Request } from "express";

import { TrackingRedirectService } from "./tracking-redirect.service";

type ResolveBody = {
  slug: string;
  sessionToken?: string | null;
  qrId?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
  utmTerm?: string | null;
};

@Controller("public/tracking")
export class PublicTrackingController {
  constructor(
    @Inject(TrackingRedirectService) private readonly tracking: TrackingRedirectService,
    @Inject(ConfigService) private readonly config: ConfigService,
  ) {}

  @Post("resolve")
  async resolve(
    @Body() body: ResolveBody,
    @Req() req: Request,
  ): Promise<ApiResponse<{ redirectUrl: string; sessionToken: string }>> {
    const publicAppUrl =
      this.config.get<string>("PUBLIC_APP_URL") ??
      this.config.get<string>("CORS_ORIGIN") ??
      "http://localhost:3000";

    const data = await this.tracking.resolveVisit({
      slug: body.slug,
      sessionToken: body.sessionToken,
      qrId: body.qrId,
      utmSource: body.utmSource,
      utmMedium: body.utmMedium,
      utmCampaign: body.utmCampaign,
      utmContent: body.utmContent,
      utmTerm: body.utmTerm,
      userAgent: req.headers["user-agent"],
      ip: req.ip,
      publicAppUrl,
    });

    return { success: true, data };
  }
}
