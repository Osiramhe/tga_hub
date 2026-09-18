import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import type { CampaignAttribution } from "@gah/types";

import { type AttributionService } from "./attribution.service";
import { type CaptureSessionDto } from "./dto/capture-session.dto";
import { type TrackEventDto } from "./dto/track-event.dto";

@Controller("attribution")
export class AttributionController {
  constructor(private readonly attributionService: AttributionService) {}

  @Post("sessions")
  async captureSession(
    @Body() dto: CaptureSessionDto,
  ): Promise<{ success: true; data: CampaignAttribution }> {
    const data = await this.attributionService.captureSession(dto);
    return { success: true, data };
  }

  @Get("sessions/:token")
  async getSession(
    @Param("token") token: string,
  ): Promise<{ success: true; data: CampaignAttribution }> {
    const data = await this.attributionService.getSession(token);
    return { success: true, data };
  }

  @Post("events")
  async trackEvent(
    @Body() dto: TrackEventDto,
  ): Promise<{ success: true; data: { eventId: string } }> {
    const result = await this.attributionService.trackEvent(dto);
    return { success: true, data: { eventId: result.eventId } };
  }
}
