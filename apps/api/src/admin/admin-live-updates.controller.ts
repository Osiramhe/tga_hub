import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { ApiResponse } from "@gah/types";
import type { Request } from "express";

import type { AuthUser } from "../auth/auth.types";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";

import { AdminLiveUpdatesService, type LiveUpdateAdminDto } from "./admin-live-updates.service";
import {
  createLiveUpdateSchema,
  updateLiveUpdateSchema,
  type CreateLiveUpdateDto,
  type UpdateLiveUpdateDto,
} from "./dto/live-update.dto";

@Controller("admin/live-updates/:slug")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminLiveUpdatesController {
  constructor(@Inject(AdminLiveUpdatesService) private readonly service: AdminLiveUpdatesService) {}

  @Get()
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async list(@Param("slug") slug: string): Promise<ApiResponse<LiveUpdateAdminDto[]>> {
    return { success: true, data: await this.service.list(slug) };
  }

  @Post()
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async createDraft(
    @Param("slug") slug: string,
    @Body() body: CreateLiveUpdateDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<LiveUpdateAdminDto>> {
    const parsed = createLiveUpdateSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return {
      success: true,
      data: await this.service.createDraft(slug, parsed.data, user.id, req.ip),
    };
  }

  @Patch(":id")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async updateDraft(
    @Param("slug") slug: string,
    @Param("id") id: string,
    @Body() body: UpdateLiveUpdateDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<LiveUpdateAdminDto>> {
    const parsed = updateLiveUpdateSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return {
      success: true,
      data: await this.service.updateDraft(slug, id, parsed.data, user.id, req.ip),
    };
  }

  @Post(":id/publish")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async publish(
    @Param("slug") slug: string,
    @Param("id") id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<LiveUpdateAdminDto>> {
    return { success: true, data: await this.service.publish(slug, id, user.id, req.ip) };
  }

  @Post(":id/archive")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async archive(
    @Param("slug") slug: string,
    @Param("id") id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<LiveUpdateAdminDto>> {
    return { success: true, data: await this.service.archive(slug, id, user.id, req.ip) };
  }
}
