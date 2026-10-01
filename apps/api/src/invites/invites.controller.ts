import { Body, Controller, Inject, Post } from "@nestjs/common";
import type { CreateInviteResponse, InviteRecord, TrackInviteResponse } from "@gah/types";
import { ConfigService } from "@nestjs/config";

import { type CreateInviteDto } from "./dto/create-invite.dto";
import { type TrackInviteDto } from "./dto/track-invite.dto";
import { InvitesService } from "./invites.service";

@Controller("invites")
export class InvitesController {
  constructor(
    @Inject(InvitesService) private readonly invitesService: InvitesService,
    @Inject(ConfigService) private readonly config: ConfigService,
  ) {}

  private appBaseUrl(): string {
    return (
      this.config.get<string>("NEXT_PUBLIC_APP_URL") ??
      this.config.get<string>("APP_URL") ??
      "http://localhost:3000"
    );
  }

  @Post()
  async createInvite(@Body() dto: CreateInviteDto): Promise<CreateInviteResponse> {
    const data: InviteRecord = await this.invitesService.createInvite(dto, this.appBaseUrl());
    return { success: true, data };
  }

  @Post("open")
  async trackOpened(@Body() dto: TrackInviteDto): Promise<TrackInviteResponse> {
    const data = await this.invitesService.trackOpened(dto);
    return { success: true, data };
  }

  @Post("convert")
  async trackConverted(@Body() dto: TrackInviteDto): Promise<TrackInviteResponse> {
    const data = await this.invitesService.trackConverted(dto);
    return { success: true, data };
  }
}
