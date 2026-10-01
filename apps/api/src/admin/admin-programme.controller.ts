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

import { AdminProgrammeService, type ProgrammeItemDto } from "./admin-programme.service";
import {
  createProgrammeItemSchema,
  reorderProgrammeSchema,
  updateProgrammeItemSchema,
  type CreateProgrammeItemDto,
  type ReorderProgrammeDto,
  type UpdateProgrammeItemDto,
} from "./dto/programme.dto";

@Controller("admin/programme/:slug")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminProgrammeController {
  constructor(@Inject(AdminProgrammeService) private readonly service: AdminProgrammeService) {}

  @Get()
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async list(@Param("slug") slug: string): Promise<ApiResponse<ProgrammeItemDto[]>> {
    const data = await this.service.list(slug);
    return { success: true, data };
  }

  @Post("reorder")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async reorder(
    @Param("slug") slug: string,
    @Body() body: ReorderProgrammeDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<ProgrammeItemDto[]>> {
    const parsed = reorderProgrammeSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    const data = await this.service.reorder(slug, parsed.data, user.id, req.ip);
    return { success: true, data };
  }

  @Post()
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async create(
    @Param("slug") slug: string,
    @Body() body: CreateProgrammeItemDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<ProgrammeItemDto>> {
    const parsed = createProgrammeItemSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    const data = await this.service.create(slug, parsed.data, user.id, req.ip);
    return { success: true, data };
  }

  @Patch(":id")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async update(
    @Param("slug") slug: string,
    @Param("id") id: string,
    @Body() body: UpdateProgrammeItemDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<ProgrammeItemDto>> {
    const parsed = updateProgrammeItemSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    const data = await this.service.update(slug, id, parsed.data, user.id, req.ip);
    return { success: true, data };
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
