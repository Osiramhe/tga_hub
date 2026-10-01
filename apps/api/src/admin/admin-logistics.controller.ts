import {
  BadRequestException,
  Body,
  Controller,
  Delete,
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

import { AdminLogisticsService, type LogisticsAdminDto } from "./admin-logistics.service";
import {
  updateLogisticsSchema,
  upsertFaqSchema,
  type UpdateLogisticsDto,
  type UpsertFaqDto,
} from "./dto/logistics.dto";

@Controller("admin/logistics/:slug")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminLogisticsController {
  constructor(@Inject(AdminLogisticsService) private readonly service: AdminLogisticsService) {}

  @Get()
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async get(@Param("slug") slug: string): Promise<ApiResponse<LogisticsAdminDto>> {
    return { success: true, data: await this.service.get(slug) };
  }

  @Patch()
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async update(
    @Param("slug") slug: string,
    @Body() body: UpdateLogisticsDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<LogisticsAdminDto>> {
    const parsed = updateLogisticsSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return { success: true, data: await this.service.update(slug, parsed.data, user.id, req.ip) };
  }

  @Post("faqs")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async upsertFaq(
    @Param("slug") slug: string,
    @Body() body: UpsertFaqDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<LogisticsAdminDto>> {
    const parsed = upsertFaqSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return {
      success: true,
      data: await this.service.upsertFaq(slug, parsed.data, user.id, req.ip),
    };
  }

  @Delete("faqs/:faqId")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async archiveFaq(
    @Param("slug") slug: string,
    @Param("faqId") faqId: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<null>> {
    await this.service.archiveFaq(slug, faqId, user.id, req.ip);
    return { success: true, data: null };
  }
}
