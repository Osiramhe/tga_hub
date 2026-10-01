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
import type { AdminUsersListResponse, ApiResponse } from "@gah/types";
import type { Request } from "express";

import type { AuthUser } from "../auth/auth.types";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";

import { AdminUsersService } from "./admin-users.service";
import {
  createAdminUserSchema,
  updateAdminUserSchema,
  type CreateAdminUserDto,
  type UpdateAdminUserDto,
} from "./dto/admin-user.dto";

@Controller("admin/users")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminUsersController {
  constructor(@Inject(AdminUsersService) private readonly usersService: AdminUsersService) {}

  @Get()
  @Roles("TECHNICAL_SUPER_ADMIN")
  async list(): Promise<AdminUsersListResponse> {
    const data = await this.usersService.list();
    return { success: true, data };
  }

  @Post()
  @Roles("TECHNICAL_SUPER_ADMIN")
  async create(
    @Body() body: CreateAdminUserDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<import("@gah/types").AdminUserRecord>> {
    const parsed = createAdminUserSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }

    const data = await this.usersService.create(parsed.data, user.id, req.ip);
    return { success: true, data };
  }

  @Patch(":id")
  @Roles("TECHNICAL_SUPER_ADMIN")
  async update(
    @Param("id") id: string,
    @Body() body: UpdateAdminUserDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<ApiResponse<import("@gah/types").AdminUserRecord>> {
    const parsed = updateAdminUserSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }

    const data = await this.usersService.update(id, parsed.data, user.id, req.ip);
    return { success: true, data };
  }
}
