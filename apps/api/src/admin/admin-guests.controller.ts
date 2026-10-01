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

import { AdminGuestsService, type GuestAdminDto } from "./admin-guests.service";
import {
  createGuestSchema,
  reorderGuestsSchema,
  updateGuestSchema,
  type CreateGuestDto,
  type ReorderGuestsDto,
  type UpdateGuestDto,
} from "./dto/guest.dto";

@Controller("admin/guests/:slug")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminGuestsController {
  constructor(@Inject(AdminGuestsService) private readonly service: AdminGuestsService) {}

  @Get()
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async list(@Param("slug") slug: string): Promise<ApiResponse<GuestAdminDto[]>> {
    return { success: true, data: await this.service.list(slug) };
  }

  @Post("reorder")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async reorder(
    @Param("slug") slug: string,
    @Body() body: ReorderGuestsDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<GuestAdminDto[]>> {
    const parsed = reorderGuestsSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return { success: true, data: await this.service.reorder(slug, parsed.data, user.id, req.ip) };
  }

  @Post()
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async create(
    @Param("slug") slug: string,
    @Body() body: CreateGuestDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<GuestAdminDto>> {
    const parsed = createGuestSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return { success: true, data: await this.service.create(slug, parsed.data, user.id, req.ip) };
  }

  @Patch(":id")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async update(
    @Param("slug") slug: string,
    @Param("id") id: string,
    @Body() body: UpdateGuestDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<GuestAdminDto>> {
    const parsed = updateGuestSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return {
      success: true,
      data: await this.service.update(slug, id, parsed.data, user.id, req.ip),
    };
  }

  @Delete(":id")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async archive(
    @Param("slug") slug: string,
    @Param("id") id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<null>> {
    await this.service.archive(slug, id, user.id, req.ip);
    return { success: true, data: null };
  }
}
