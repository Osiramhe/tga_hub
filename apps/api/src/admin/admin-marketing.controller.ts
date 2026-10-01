import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  Inject,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type {
  ApiResponse,
  CampaignAssetRecord,
  CampaignChannelRecord,
  CampaignSourceRecord,
  MarketingCampaignRecord,
  MediaPartnerRecord,
  QrCodeRecord,
  TrackingLinkRecord,
  TrackingLinkStats,
} from "@gah/types";
import type { Request, Response } from "express";

import type { AuthUser } from "../auth/auth.types";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";

import { AdminMarketingService } from "./admin-marketing.service";
import {
  createAssetSchema,
  createCampaignSchema,
  createChannelSchema,
  createLinkSchema,
  createPartnerSchema,
  createQrSchema,
  createSourceSchema,
  updateLinkStatusSchema,
  type CreateAssetDto,
  type CreateCampaignDto,
  type CreateChannelDto,
  type CreateLinkDto,
  type CreatePartnerDto,
  type CreateQrDto,
  type CreateSourceDto,
  type UpdateLinkStatusDto,
} from "./dto/marketing.dto";

@Controller("admin/marketing")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminMarketingController {
  constructor(
    @Inject(AdminMarketingService) private readonly marketing: AdminMarketingService,
    @Inject(ConfigService) private readonly config: ConfigService,
  ) {}

  private appUrl(): string {
    return (
      this.config.get<string>("PUBLIC_APP_URL") ??
      this.config.get<string>("CORS_ORIGIN") ??
      "http://localhost:3000"
    );
  }

  @Get("campaigns")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async campaigns(): Promise<ApiResponse<MarketingCampaignRecord[]>> {
    return { success: true, data: await this.marketing.listCampaigns() };
  }

  @Post("campaigns")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async createCampaign(
    @Body() body: CreateCampaignDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<MarketingCampaignRecord>> {
    const parsed = createCampaignSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return {
      success: true,
      data: await this.marketing.createCampaign(parsed.data, user.id, this.appUrl(), req.ip),
    };
  }

  @Get("sources")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async sources(): Promise<ApiResponse<CampaignSourceRecord[]>> {
    return { success: true, data: await this.marketing.listSources() };
  }

  @Post("sources")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async createSource(
    @Body() body: CreateSourceDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<CampaignSourceRecord>> {
    const parsed = createSourceSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return { success: true, data: await this.marketing.createSource(parsed.data, user.id, req.ip) };
  }

  @Get("channels")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async channels(): Promise<ApiResponse<CampaignChannelRecord[]>> {
    return { success: true, data: await this.marketing.listChannels() };
  }

  @Post("channels")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async createChannel(
    @Body() body: CreateChannelDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<CampaignChannelRecord>> {
    const parsed = createChannelSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return {
      success: true,
      data: await this.marketing.createChannel(parsed.data, user.id, req.ip),
    };
  }

  @Get("partners")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async partners(): Promise<ApiResponse<MediaPartnerRecord[]>> {
    return { success: true, data: await this.marketing.listPartners() };
  }

  @Post("partners")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async createPartner(
    @Body() body: CreatePartnerDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<MediaPartnerRecord>> {
    const parsed = createPartnerSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return {
      success: true,
      data: await this.marketing.createPartner(parsed.data, user.id, req.ip),
    };
  }

  @Get("assets")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async assets(): Promise<ApiResponse<CampaignAssetRecord[]>> {
    return { success: true, data: await this.marketing.listAssets() };
  }

  @Post("assets")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async createAsset(
    @Body() body: CreateAssetDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<CampaignAssetRecord>> {
    const parsed = createAssetSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return {
      success: true,
      data: await this.marketing.createAsset(parsed.data, user.id, this.appUrl(), req.ip),
    };
  }

  @Get("links")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async links(): Promise<ApiResponse<TrackingLinkRecord[]>> {
    return { success: true, data: await this.marketing.listLinks(this.appUrl()) };
  }

  @Post("links")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async createLink(
    @Body() body: CreateLinkDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<TrackingLinkRecord>> {
    const parsed = createLinkSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return {
      success: true,
      data: await this.marketing.createLink(parsed.data, user.id, this.appUrl(), req.ip),
    };
  }

  @Patch("links/:id/status")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async updateLinkStatus(
    @Param("id") id: string,
    @Body() body: UpdateLinkStatusDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<TrackingLinkRecord>> {
    const parsed = updateLinkStatusSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return {
      success: true,
      data: await this.marketing.updateLinkStatus(id, parsed.data, user.id, this.appUrl(), req.ip),
    };
  }

  @Get("links/:id/stats")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async linkStats(@Param("id") id: string): Promise<ApiResponse<TrackingLinkStats>> {
    return { success: true, data: await this.marketing.linkStats(id) };
  }

  @Get("qr")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async listQr(): Promise<ApiResponse<QrCodeRecord[]>> {
    return { success: true, data: await this.marketing.listQr(this.appUrl()) };
  }

  @Post("qr")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async createQr(
    @Body() body: CreateQrDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<QrCodeRecord>> {
    const parsed = createQrSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return {
      success: true,
      data: await this.marketing.createQr(parsed.data, user.id, this.appUrl(), req.ip),
    };
  }

  @Patch("qr/:id/deactivate")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async deactivateQr(
    @Param("id") id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<QrCodeRecord>> {
    return {
      success: true,
      data: await this.marketing.deactivateQr(id, user.id, this.appUrl(), req.ip),
    };
  }

  @Get("qr/:id/png")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  @Header("Content-Type", "image/png")
  async qrPng(@Param("id") id: string, @Res() res: Response): Promise<void> {
    const buffer = await this.marketing.getQrPngBuffer(id, this.appUrl());
    res.send(buffer);
  }
}
